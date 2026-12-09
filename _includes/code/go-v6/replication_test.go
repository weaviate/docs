package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"slices"
	"testing"
	"time"

	"github.com/google/uuid"
	weaviate "github.com/weaviate/weaviate-go-client/v6"
	"github.com/weaviate/weaviate-go-client/v6/cluster"
	"github.com/weaviate/weaviate-go-client/v6/collections"
	"github.com/weaviate/weaviate-go-client/v6/data"
	"github.com/weaviate/weaviate-go-client/v6/replication"
)

// connectThreeNode returns a client connected to node 1 of the three-node
// cluster the docs CI stack runs (tests/docker-compose-three-nodes.yml: HTTP
// :8180 / gRPC :50151, replica movement enabled). Host and ports are
// overridable by environment variable. It sits outside every snippet marker.
func connectThreeNode(t *testing.T) *weaviate.Client {
	t.Helper()
	client, err := weaviate.NewClient(context.Background(),
		weaviate.WithScheme("http"),
		weaviate.WithHTTPHost(getenvOr("WEAVIATE_CLUSTER_HTTP_HOST", "localhost")),
		weaviate.WithHTTPPort(getenvOr("WEAVIATE_CLUSTER_HTTP_PORT", "8180")),
		weaviate.WithGRPCHost(getenvOr("WEAVIATE_CLUSTER_GRPC_HOST", "localhost")),
		weaviate.WithGRPCPort(getenvOr("WEAVIATE_CLUSTER_GRPC_PORT", "50151")),
	)
	if err != nil {
		t.Fatalf("connect to the three-node cluster: %v", err)
	}
	return client
}

// createReplicatedCollection (re)creates a collection with two replicas per
// shard, seeds one object, and returns the shard name, a node that holds a
// replica, and the node that does not.
func createReplicatedCollection(t *testing.T, client *weaviate.Client, name string) (shard, source, target string) {
	t.Helper()
	ctx := context.Background()
	_ = client.Collections.Delete(ctx, name)
	t.Cleanup(func() { _ = client.Collections.Delete(context.Background(), name) })
	if _, err := client.Collections.Create(ctx, collections.Collection{
		Name: name,
		Properties: []collections.Property{
			{Name: "title", DataType: collections.DataTypeText},
			{Name: "body", DataType: collections.DataTypeText},
		},
		Replication: &collections.ReplicationConfig{Factor: 2},
	}); err != nil {
		t.Fatalf("create %s: %v", name, err)
	}
	if _, err := client.Collections.Use(name).Data.Insert(ctx, &data.Object{
		Properties: map[string]any{
			"title": "Lorem Ipsum",
			"body":  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
		},
	}); err != nil {
		t.Fatalf("seed %s: %v", name, err)
	}
	shards, err := client.Cluster.ListShardReplicas(ctx, cluster.ListShardReplicasOptions{Collection: name})
	if err != nil {
		t.Fatalf("sharding state of %s: %v", name, err)
	}
	if len(shards) == 0 || len(shards[0].Replicas) != 2 {
		t.Fatalf("sharding state of %s = %+v, want replicas on 2 nodes", name, shards)
	}
	for _, node := range []string{"node1", "node2", "node3"} {
		if !slices.Contains(shards[0].Replicas, node) {
			target = node
			break
		}
	}
	return shards[0].Shard, shards[0].Replicas[0], target
}

// replicationGone reports whether a replication request failed because the
// operation record no longer exists.
func replicationGone(err error) bool {
	var httpErr *weaviate.HTTPError
	return errors.As(err, &httpErr) && httpErr.Code == http.StatusNotFound
}

// pollReplication calls check until it reports done, returns an error, or the
// timeout passes. Replica movement state changes are asynchronous.
func pollReplication(t *testing.T, timeout time.Duration, what string, check func() (bool, error)) {
	t.Helper()
	deadline := time.Now().Add(timeout)
	for {
		done, err := check()
		if err != nil {
			t.Fatalf("%s: %v", what, err)
		}
		if done {
			return
		}
		if time.Now().After(deadline) {
			t.Fatalf("%s: still not true after %s", what, timeout)
		}
		time.Sleep(250 * time.Millisecond)
	}
}

// listedIDs returns the IDs of every replication operation the cluster lists.
func listedIDs(ctx context.Context, client *weaviate.Client) ([]uuid.UUID, error) {
	ops, err := client.Replication.List(ctx, replication.ListOptions{})
	if err != nil {
		return nil, err
	}
	ids := make([]uuid.UUID, 0, len(ops))
	for _, op := range ops {
		ids = append(ids, op.ID)
	}
	return ids, nil
}

// TestReplicaMovement walks through the replica movement operations in the
// order the how-to page shows them: inspect the sharding state, copy a shard
// replica, list, check, cancel and delete the operation, and delete all
// operation records. A second copy on another collection gives the single
// delete and the delete-all their own evidence.
func TestReplicaMovement(t *testing.T) {
	ctx := context.Background()
	client := connectThreeNode(t)
	// Cleanups run last in, first out, so the client closes after the others.
	t.Cleanup(func() { _ = client.Close() })

	// Start from a cluster with no operation records. Deletion is asynchronous,
	// and delete-all skips a copy that is finishing, so repeat it until clear.
	t.Cleanup(func() { _ = client.Replication.DeleteAll(context.Background()) })
	pollReplication(t, 60*time.Second, "no replication operation is listed before the test", func() (bool, error) {
		_ = client.Replication.DeleteAll(ctx)
		ids, err := listedIDs(ctx, client)
		return len(ids) == 0, err
	})

	// A second operation that the cancel and the single delete must leave alone.
	otherShard, otherSource, otherTarget := createReplicatedCollection(t, client, "MyOtherReplicatedDocCollection")
	other, err := client.Replication.Copy(ctx, replication.CopyOptions{
		Collection: "MyOtherReplicatedDocCollection",
		Shard:      otherShard,
		Source:     otherSource,
		Target:     otherTarget,
	})
	if err != nil {
		t.Fatalf("start the second copy: %v", err)
	}

	collectionName := "MyReplicatedDocCollection"
	createReplicatedCollection(t, client, collectionName)

	// START CheckShardingState
	shards, err := client.Cluster.ListShardReplicas(ctx, cluster.ListShardReplicasOptions{
		Collection: collectionName,
		// Shard: shardName, // Optional: specify a shard to filter results
	})
	if err != nil {
		// handle error
		panic(err)
	}

	for _, shard := range shards {
		fmt.Printf("Nodes for shard %q: %v\n", shard.Shard, shard.Replicas)
	}
	// END CheckShardingState

	if len(shards) == 0 || len(shards[0].Replicas) != 2 {
		t.Fatalf("sharding state = %+v, want replicas on 2 nodes", shards)
	}
	shardName := shards[0].Shard
	sourceNodeName := shards[0].Replicas[0]
	targetNodeName := ""
	for _, node := range []string{"node1", "node2", "node3"} {
		if !slices.Contains(shards[0].Replicas, node) {
			targetNodeName = node
			break
		}
	}

	// START ReplicateShard
	operation, err := client.Replication.Copy(ctx, replication.CopyOptions{
		Collection: collectionName,
		Shard:      shardName,
		Source:     sourceNodeName,
		Target:     targetNodeName,
	})
	// Use client.Replication.Move with the same options to move the replica instead.
	if err != nil {
		// handle error
		panic(err)
	}
	fmt.Printf("Replication initiated, ID: %s\n", operation.ID)
	// END ReplicateShard

	// START ListReplicationOperations
	allOperations, err := client.Replication.List(ctx, replication.ListOptions{})
	if err != nil {
		// handle error
		panic(err)
	}
	fmt.Printf("Total replication operations: %d\n", len(allOperations))

	filteredOperations, err := client.Replication.List(ctx, replication.ListOptions{
		Collection: collectionName,
		Target:     targetNodeName,
	})
	if err != nil {
		// handle error
		panic(err)
	}
	fmt.Printf("Filtered operations for collection %q on %q: %d\n",
		collectionName, targetNodeName, len(filteredOperations))
	// END ListReplicationOperations

	if len(filteredOperations) != 1 || filteredOperations[0].ID != operation.ID {
		t.Fatalf("filtered operations = %+v, want only %s", filteredOperations, operation.ID)
	}

	// START CheckOperationStatus
	status, err := client.Replication.Get(ctx, replication.GetOptions{
		ID: operation.ID,
	})
	if err != nil {
		// handle error
		panic(err)
	}
	fmt.Printf("Status for %s: %s\n", operation.ID, status.Current.State)
	// END CheckOperationStatus

	if status.ID != operation.ID || status.Current.State == "" {
		t.Fatalf("operation status = %+v", status)
	}
	// This status is read right before the cancel. A copy that already finished
	// cannot be cancelled, so fail here rather than let the cancel step pass
	// without doing anything.
	if !status.CanCancel || status.Current.State == replication.StateReady {
		t.Fatalf("operation %s is no longer cancellable (state %s), so the cancel step cannot be checked", operation.ID, status.Current.State)
	}

	// START CancelOperation
	if err := client.Replication.Cancel(ctx, operation.ID); err != nil {
		// handle error
		panic(err)
	}
	// END CancelOperation

	// The cancelled operation ends CANCELLED or its record goes away. Without the
	// cancel it runs on to READY.
	pollReplication(t, 60*time.Second, "the cancelled operation reaches CANCELLED", func() (bool, error) {
		op, err := client.Replication.Get(ctx, replication.GetOptions{ID: operation.ID})
		if replicationGone(err) {
			return true, nil
		}
		if err != nil {
			return false, err
		}
		switch op.Current.State {
		case replication.StateCanceled:
			return true, nil
		case replication.StateReady:
			return false, fmt.Errorf("operation %s reached READY, so it was not cancelled", operation.ID)
		}
		return false, nil
	})

	// START DeleteOperationRecord
	if err := client.Replication.Delete(ctx, operation.ID); err != nil {
		// handle error
		panic(err)
	}
	// END DeleteOperationRecord

	// Deletion is asynchronous. The deleted record must go away while the
	// other operation's record stays.
	pollReplication(t, 30*time.Second, "the deleted record is gone and the other record remains", func() (bool, error) {
		ids, err := listedIDs(ctx, client)
		if err != nil {
			return false, err
		}
		if !slices.Contains(ids, other.ID) {
			return false, fmt.Errorf("the other operation %s is no longer listed", other.ID)
		}
		return !slices.Contains(ids, operation.ID), nil
	})

	// Delete-all skips an operation that is past the point of cancelling but not
	// yet READY. Wait for the other copy to finish so delete-all must remove it.
	pollReplication(t, 90*time.Second, "the other copy reaches READY", func() (bool, error) {
		op, err := client.Replication.Get(ctx, replication.GetOptions{ID: other.ID})
		if err != nil {
			return false, err
		}
		return op.Current.State == replication.StateReady, nil
	})

	// START DeleteAllOperationRecords
	if err := client.Replication.DeleteAll(ctx); err != nil {
		// handle error
		panic(err)
	}
	// END DeleteAllOperationRecords

	// Deletion is asynchronous. Poll until no operation is left.
	pollReplication(t, 30*time.Second, "no replication operation is listed after delete-all", func() (bool, error) {
		ids, err := listedIDs(ctx, client)
		if err != nil {
			return false, err
		}
		return len(ids) == 0, nil
	})
}

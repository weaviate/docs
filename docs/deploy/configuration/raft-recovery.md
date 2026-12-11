---
title: Raft metadata and recovery
sidebar_label: Raft metadata and recovery
description: "What the Raft directory of a Weaviate node holds, how to check the Raft state, and how to recover when Raft state or quorum is lost."
image: og/docs/configuration.jpg
# tags: ['configuration', 'cluster', 'raft', 'recovery']
---

Weaviate stores cluster metadata with the [Raft consensus algorithm](/weaviate/concepts/replication-architecture/consistency.md). This page describes what each node stores, how to inspect the Raft state, and what to do when that state or the Raft quorum is lost.

## What the `raft` directory holds

Each node keeps its Raft state in the `raft` directory inside its data path ([`PERSISTENCE_DATA_PATH`](/deploy/configuration/env-vars/index.md#PERSISTENCE_DATA_PATH)). This state holds the cluster metadata:

- Collection definitions, including their sharding state and tenants
- RBAC roles
- Database users
- Aliases

The directory contains:

- `raft.db`, the Raft log and the node's Raft election state.
- `snapshots`, periodic snapshots of the metadata. A snapshot is written only after enough metadata changes. An empty `snapshots` directory is normal on a cluster with few schema changes. The state is then held in `raft.db` alone.
- `db_users`, the database users in `users.json`.

The objects and vector indexes of each collection are stored separately, in the collection data directories.

## Check the Raft state

To see the Raft state of each node, use the `GET /v1/cluster/statistics` endpoint. For each node, the `raft` section shows whether the node is the `Leader` or a `Follower`, its term, its applied and committed log indexes, and the latest Raft configuration. A node that is down does not appear in the response. See also [Cluster synchronization](./status.md#cluster-synchronization).

Weaviate has no API to choose the leader. The voter nodes elect it. When you stop the leader gracefully, it transfers leadership to another voter before it shuts down.

## Lost or corrupt Raft state

If `raft.db` is corrupt, the node fails to start, for example with the error `bolt db: invalid database`.

Weaviate does not rebuild collection definitions from the collection data directories. On a single node, a lost `raft` directory gives an empty schema. The data directories stay on disk, but the node does not load them. To recover a single node, restore the collections from a [backup](./backups.md).

In a cluster that still has quorum, a node can recover its Raft state from the other nodes. The node rejoins, receives the metadata from the leader and loads its own data directories again. To recover a follower node this way:

1. Stop the node.
1. Move its `raft` directory aside. Keep the copy.
1. Start the node.

## Forced one-node recovery

A Raft cluster needs a quorum, a majority of its voter nodes, to accept metadata changes and elect a leader. If the quorum is lost for good, for example because most voter nodes and their volumes are gone, a surviving node can be forced to form a new cluster with itself as the only voter.

To force the recovery, restart the surviving node with both of these variables set to `true`:

- [`RAFT_ENABLE_ONE_NODE_RECOVERY`](/deploy/configuration/env-vars/index.md#RAFT_ENABLE_ONE_NODE_RECOVERY)
- [`RAFT_FORCE_ONE_NODE_RECOVERY`](/deploy/configuration/env-vars/index.md#RAFT_FORCE_ONE_NODE_RECOVERY)

`RAFT_FORCE_ONE_NODE_RECOVERY` has no effect without `RAFT_ENABLE_ONE_NODE_RECOVERY`.

```yaml
services:
  weaviate:
    environment:
      RAFT_ENABLE_ONE_NODE_RECOVERY: 'true'
      RAFT_FORCE_ONE_NODE_RECOVERY: 'true'
```

The recovery runs again on every restart while both variables are set. Remove them once the node is running as the only voter.

When you start a stopped node again, it rejoins the cluster by itself and serves the data on its disk again.

### What the node keeps

After the recovery, the node keeps:

- The full schema, including collection definitions, RBAC roles, users and aliases.
- The shards stored on this node.
- Its replica of each replicated collection. These replicas can be read at consistency level `ONE`.

### What becomes unavailable

- The data of collections without replication that was stored on the lost nodes. See also [Known issues in v1.41](#known-issues-in-v141).
- Writes to replicated collections at the default consistency level fail until enough replicas are back. The same applies to reads at consistency level `QUORUM` or `ALL`.

### Known issues in v1.41

- After the first forced recovery, the node rejects every write until a schema change is applied, for example creating a collection.
- The recovery can assign shards of non-replicated collections from the lost nodes to the surviving node. These shards are empty. Reads of their objects return "not found", not an error. Writes to them are lost when the node restarts without the recovery variables, because the shards then belong to their original nodes again.

## Further resources

- [Environment variables: Multi-node instances](/deploy/configuration/env-vars/index.md#multi-node-instances)
- [Backups](./backups.md)
- [Replication](./replication.md)
- [Concepts: Consistency](/weaviate/concepts/replication-architecture/consistency.md)

## Questions and feedback

import DocsFeedback from '/_includes/docs-feedback.mdx';

<DocsFeedback/>

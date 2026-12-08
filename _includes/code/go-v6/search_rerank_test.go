package main

import (
	"context"
	"fmt"
	"testing"

	"github.com/google/uuid"
	weaviate "github.com/weaviate/weaviate-go-client/v6"
	"github.com/weaviate/weaviate-go-client/v6/collections"
	"github.com/weaviate/weaviate-go-client/v6/data"
	"github.com/weaviate/weaviate-go-client/v6/modules"
	"github.com/weaviate/weaviate-go-client/v6/query"
)

// rerankerDummy is a test-only module type that selects the reranker-dummy
// module on the docs test instance. It scores each result by the length of the
// reranked property, so the tests can tell a reranked order from the original
// one without a model or an API key. It sits outside every snippet marker.
type rerankerDummy struct{}

func (rerankerDummy) Name() string { return "reranker-dummy" }

// setupJeopardyRerank (re)creates a vectorized JeopardyQuestion collection with
// a reranker module and seeds it. The short question matches "paper" best for
// BM25, while the longest question gets the highest reranker score.
func setupJeopardyRerank(t *testing.T, client *weaviate.Client) {
	t.Helper()
	ctx := context.Background()
	_ = client.Collections.Delete(ctx, "JeopardyQuestion")
	if _, err := client.Collections.Create(ctx, collections.Collection{
		Name: "JeopardyQuestion",
		Properties: []collections.Property{
			{Name: "question", DataType: collections.DataTypeText},
			{Name: "answer", DataType: collections.DataTypeText},
		},
		Vectors: map[string]collections.VectorConfig{
			"default": {Vectorizer: contextionaryVectorizer{}},
		},
		RerankerModules: []modules.Module{rerankerDummy{}},
	}); err != nil {
		t.Fatalf("create JeopardyQuestion collection: %v", err)
	}

	q1 := uuid.MustParse("c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f")
	q2 := uuid.MustParse("d2e3f4a5-b6c7-4d8e-9f0a-1b2c3d4e5f6a")
	q3 := uuid.MustParse("e3f4a5b6-c7d8-4e9f-8a1b-2c3d4e5f6a7b")
	jeopardy := client.Collections.Use("JeopardyQuestion")
	if _, err := jeopardy.Data.Insert(ctx,
		&data.Object{UUID: &q1, Properties: map[string]any{
			"question": "Paper planes are flying toys",
			"answer":   "Paper airplane",
		}},
		&data.Object{UUID: &q2, Properties: map[string]any{
			"question": "This flying machine, built by the Wright brothers, made front-page news in every paper in 1903",
			"answer":   "Wright Flyer",
		}},
		&data.Object{UUID: &q3, Properties: map[string]any{
			"question": "A bird is flying",
			"answer":   "Sparrow",
		}},
	); err != nil {
		t.Fatalf("seed JeopardyQuestion: %v", err)
	}
	waitForCount(t, jeopardy, 3)
	waitForNearText(t, jeopardy, []string{"flying"})
}

// requireLengthOrder checks that results come back ordered by descending
// question length, which is the reranker-dummy score.
func requireLengthOrder(t *testing.T, objects []query.Object[map[string]any]) {
	t.Helper()
	if len(objects) < 2 {
		t.Fatalf("want at least 2 results, got %d", len(objects))
	}
	for i := 1; i < len(objects); i++ {
		prev, _ := objects[i-1].Properties["question"].(string)
		cur, _ := objects[i].Properties["question"].(string)
		if len(prev) < len(cur) {
			t.Fatalf("results are not in reranked order: %q (len %d) before %q (len %d)", prev, len(prev), cur, len(cur))
		}
	}
}

// TestRerankVectorResults reranks the results of a vector (near-text) search.
func TestRerankVectorResults(t *testing.T) {
	ctx := context.Background()
	client := connectLocal(t)
	defer client.Close()

	setupJeopardyRerank(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START RerankVectorResults
	jeopardy := client.Collections.Use("JeopardyQuestion")

	response, err := jeopardy.Query.NearText(ctx, query.NearText{
		Concepts: []string{"flying"},
		Limit:    10,
		// highlight-start
		Rerank: query.RerankExpr{
			Property: "question",    // The property to rerank on
			Query:    "publication", // The query to rerank against
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	for _, obj := range response.Objects {
		fmt.Println(obj.Properties)
	}
	// END RerankVectorResults

	requireLengthOrder(t, response.Objects)
}

// TestRerankKeywordResults reranks the results of a keyword (BM25) search.
func TestRerankKeywordResults(t *testing.T) {
	ctx := context.Background()
	client := connectLocal(t)
	defer client.Close()

	setupJeopardyRerank(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// Without a reranker, BM25 ranks the short question first. The reranked
	// order below must differ, which proves the reranker ran.
	plain, err := client.Collections.Use("JeopardyQuestion").Query.BM25(ctx, query.BM25{Query: "paper", Limit: 10})
	if err != nil {
		t.Fatal(err)
	}
	if len(plain.Objects) < 2 || plain.Objects[0].Properties["question"] != "Paper planes are flying toys" {
		t.Fatalf("unexpected BM25 baseline order: %+v", plain.Objects)
	}

	// START RerankKeywordResults
	jeopardy := client.Collections.Use("JeopardyQuestion")

	response, err := jeopardy.Query.BM25(ctx, query.BM25{
		Query: "paper",
		Limit: 10,
		// highlight-start
		Rerank: query.RerankExpr{
			Property: "question",    // The property to rerank on
			Query:    "publication", // The query to rerank against
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	for _, obj := range response.Objects {
		fmt.Println(obj.Properties)
	}
	// END RerankKeywordResults

	requireLengthOrder(t, response.Objects)
}

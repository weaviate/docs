package main

import (
	"context"
	"encoding/json"
	"net/http"
	"testing"

	"github.com/weaviate/weaviate-go-client/v6/collections"
	"github.com/weaviate/weaviate-go-client/v6/modules/openai"
)

// The reranker and update-generative snippets below are placeholders. Each one
// skips and renders a "Coming soon" note until the client adds support.

// p2gModuleConfig reads a collection's moduleConfig straight from the REST
// schema endpoint, so the test checks what the server stored.
func p2gModuleConfig(t *testing.T, collection string) map[string]map[string]any {
	t.Helper()
	resp, err := http.Get("http://localhost:8080/v1/schema/" + collection)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("GET /v1/schema/%s: HTTP %d", collection, resp.StatusCode)
	}
	var schema struct {
		ModuleConfig map[string]map[string]any `json:"moduleConfig"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&schema); err != nil {
		t.Fatal(err)
	}
	return schema.ModuleConfig
}

// TestSetReranker is a placeholder: configuring a reranker model integration on
// a collection is not yet available in the v6 Go client.
func TestSetReranker(t *testing.T) {
	t.Skip("configuring a reranker model on a collection is not yet available in the v6 Go client")

	// TODO[g-despot]: set-reranker snippet pending v6 client support
	// START SetReranker
	// Coming soon
	// END SetReranker
}

// TestUpdateReranker is a placeholder: the v6 Go client has no reranker model
// configuration on a collection, so there is nothing to update.
func TestUpdateReranker(t *testing.T) {
	t.Skip("updating a reranker model on a collection is not yet available in the v6 Go client")

	// TODO[g-despot]: update-reranker snippet pending v6 client support
	// START UpdateReranker
	// Coming soon
	// END UpdateReranker
}

// TestSetGenerative creates a collection with a default generative model
// integration.
func TestSetGenerative(t *testing.T) {
	ctx := context.Background()
	client := connectLocal(t)
	defer client.Close()

	_ = client.Collections.Delete(ctx, "Article")
	defer client.Collections.Delete(ctx, "Article")

	// START SetGenerative
	_, err := client.Collections.Create(ctx, collections.Collection{
		Name: "Article",
		Vectors: map[string]collections.VectorConfig{
			"default": {Vectorizer: openai.Text2Vec{}},
		},
		// highlight-start
		Generative: openai.Generative{
			Model: "gpt-4o", // Set your generative model (optional parameter)
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}
	// END SetGenerative

	conf, ok := p2gModuleConfig(t, "Article")["generative-openai"]
	if !ok {
		t.Fatalf("Article has no generative-openai module config: %v", p2gModuleConfig(t, "Article"))
	}
	if conf["model"] != "gpt-4o" {
		t.Fatalf("generative-openai model = %v, want gpt-4o", conf["model"])
	}
}

// TestUpdateGenerative is a placeholder: the v6 Go client has no generative
// model configuration on a collection, so there is nothing to update.
func TestUpdateGenerative(t *testing.T) {
	t.Skip("updating a generative model on a collection is not yet available in the v6 Go client")

	// TODO[g-despot]: update-generative snippet pending v6 client support
	// START UpdateGenerative
	// Coming soon
	// END UpdateGenerative
}

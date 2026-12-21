package main

import (
	"context"
	"fmt"
	"strings"
	"testing"

	"github.com/google/uuid"
	weaviate "github.com/weaviate/weaviate-go-client/v6"
	"github.com/weaviate/weaviate-go-client/v6/collections"
	"github.com/weaviate/weaviate-go-client/v6/data"
	"github.com/weaviate/weaviate-go-client/v6/generate"
	"github.com/weaviate/weaviate-go-client/v6/modules/ollama"
	"github.com/weaviate/weaviate-go-client/v6/query"
)

// The retrieval augmented generation (RAG) snippets run against the docs test
// stack's Ollama service with the llama3.2 model. The docs CI Go lane pulls
// that model before the suite runs.

// setupJeopardyGenerative (re)creates a vectorized JeopardyQuestion collection
// whose default generative model is generative-ollama with llama3.2, then seeds
// it. The server vectorizes objects with text2vec-contextionary.
func setupJeopardyGenerative(t *testing.T, client *weaviate.Client) {
	t.Helper()
	ctx := context.Background()
	_ = client.Collections.Delete(ctx, "JeopardyQuestion")
	if _, err := client.Collections.Create(ctx, collections.Collection{
		Name: "JeopardyQuestion",
		Properties: []collections.Property{
			{Name: "question", DataType: collections.DataTypeText},
			{Name: "answer", DataType: collections.DataTypeText},
			{Name: "category", DataType: collections.DataTypeText},
		},
		Vectors: map[string]collections.VectorConfig{
			"default": {Vectorizer: contextionaryVectorizer{}},
		},
		Generative: ollama.Generative{
			APIEndpoint: "http://ollama:11434",
			Model:       "llama3.2",
		},
	}); err != nil {
		t.Fatalf("create generative JeopardyQuestion collection: %v", err)
	}

	q1 := uuid.MustParse("a1b2c3d4-e5f6-4a5b-8c9d-1a2b3c4d5e6f")
	q2 := uuid.MustParse("b2c3d4e5-f6a7-4b5c-8d9e-2a3b4c5d6e7f")
	q3 := uuid.MustParse("c3d4e5f6-a7b8-4c5d-8e9f-3a4b5c6d7e80")
	q4 := uuid.MustParse("d4e5f6a7-b8c9-4d5e-8f90-4b5c6d7e8f90")
	jeopardy := client.Collections.Use("JeopardyQuestion")
	if _, err := jeopardy.Data.Insert(ctx,
		&data.Object{UUID: &q1, Properties: map[string]any{
			"question": "Including, in 19th century, one quarter of world's land and people, the sun never set on it",
			"answer":   "the British Empire", "category": "HISTORY",
		}},
		&data.Object{UUID: &q2, Properties: map[string]any{
			"question": "From Menes to the Ptolemys, this country had more kings than any other in ancient history",
			"answer":   "Egypt", "category": "HISTORY",
		}},
		&data.Object{UUID: &q3, Properties: map[string]any{
			"question": "This cute animal with a pouch lives in Australia and hops on its strong hind legs",
			"answer":   "Kangaroo", "category": "ANIMALS",
		}},
		&data.Object{UUID: &q4, Properties: map[string]any{
			"question": "This cute Australian marsupial sleeps most of the day in eucalyptus trees",
			"answer":   "Koala", "category": "ANIMALS",
		}},
	); err != nil {
		t.Fatalf("seed generative JeopardyQuestion: %v", err)
	}
	waitForCount(t, jeopardy, 4)
	waitForNearText(t, jeopardy, []string{"animals"})
}

// requireGenerated fails the test when a generated text is empty.
func requireGenerated(t *testing.T, what, text string) {
	t.Helper()
	if strings.TrimSpace(text) == "" {
		t.Fatalf("%s: the model returned no text", what)
	}
}

// TestGenerativeSinglePrompt generates one response per search result.
func TestGenerativeSinglePrompt(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupJeopardyGenerative(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START GenerativeSinglePrompt
	// highlight-start
	prompt := "Convert this quiz question: {question} and answer: {answer} into a trivia tweet."
	// highlight-end

	jeopardy := client.Collections.Use("JeopardyQuestion")
	response, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"World history"},
			Limit:    2,
		},
		// highlight-start
		Single: &generate.SinglePrompt{Prompt: prompt},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	// Print the source properties and the generated responses.
	for _, obj := range response.Objects {
		fmt.Printf("Properties: %v\n", obj.Properties)
		fmt.Printf("Single prompt result: %s\n", obj.Generative.Text)
	}
	// END GenerativeSinglePrompt

	if len(response.Objects) != 2 {
		t.Fatalf("got %d objects, want 2", len(response.Objects))
	}
	for _, obj := range response.Objects {
		requireGenerated(t, "single prompt", obj.Generative.Text)
	}
}

// TestGenerativeSingleParameters passes query-time model options and asks for
// debug information with a single prompt.
func TestGenerativeSingleParameters(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupJeopardyGenerative(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START GenerativeSingleParameters
	temperature := 0.1

	jeopardy := client.Collections.Use("JeopardyQuestion")
	response, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"World history"},
			Limit:    2,
		},
		// highlight-start
		Single: &generate.SinglePrompt{
			Prompt: "Convert this quiz question: {question} and answer: {answer} into a trivia tweet.",
			Debug:  true, // Return the full prompt sent to the model
			Provider: ollama.Generative{
				APIEndpoint: "http://ollama:11434",
				Model:       "llama3.2",
				Provider:    &ollama.Provider{Temperature: &temperature},
			},
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	// Print the source properties, the generated responses and the debug info.
	for _, obj := range response.Objects {
		fmt.Printf("Properties: %v\n", obj.Properties)
		fmt.Printf("Single prompt result: %s\n", obj.Generative.Text)
		fmt.Printf("Debug: %s\n", obj.Generative.DebugInfo.FullPrompt)
	}
	// END GenerativeSingleParameters

	if len(response.Objects) != 2 {
		t.Fatalf("got %d objects, want 2", len(response.Objects))
	}
	for _, obj := range response.Objects {
		requireGenerated(t, "single prompt with parameters", obj.Generative.Text)
		answer, _ := obj.Properties["answer"].(string)
		if !strings.Contains(obj.Generative.DebugInfo.FullPrompt, answer) {
			t.Fatalf("debug prompt %q does not contain the interpolated answer %q", obj.Generative.DebugInfo.FullPrompt, answer)
		}
	}
}

// TestGenerativeGroupedTask generates one response for all search results.
func TestGenerativeGroupedTask(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupJeopardyGenerative(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START GenerativeGroupedTask
	// highlight-start
	task := "What do these animals have in common, if anything?"
	// highlight-end

	jeopardy := client.Collections.Use("JeopardyQuestion")
	response, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"Cute animals"},
			Limit:    3,
		},
		// highlight-start
		Grouped: &generate.GroupedTask{Prompt: task},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	// Print the generated response.
	fmt.Printf("Grouped task result: %s\n", response.Generative.Text)
	// END GenerativeGroupedTask

	requireGenerated(t, "grouped task", response.Generative.Text)
}

// TestGenerativeGroupedProperties limits the properties a grouped task sends to
// the model.
func TestGenerativeGroupedProperties(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupJeopardyGenerative(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START GenerativeGroupedProperties
	task := "What do these animals have in common, if anything?"

	jeopardy := client.Collections.Use("JeopardyQuestion")
	response, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"Australian animals"},
			Limit:    3,
		},
		Grouped: &generate.GroupedTask{
			Prompt: task,
			// highlight-start
			IncludeProperties: []string{"answer", "question"},
			// highlight-end
		},
	})
	if err != nil {
		// handle error
		panic(err)
	}

	// Print the source properties and the generated response.
	// highlight-start
	for _, obj := range response.Objects {
		fmt.Printf("Properties: %v\n", obj.Properties)
	}
	fmt.Printf("Grouped task result: %s\n", response.Generative.Text)
	// highlight-end
	// END GenerativeGroupedProperties

	requireGenerated(t, "grouped task with properties", response.Generative.Text)

	// The snippet does not ask for debug info, so repeat the same grouped task
	// with Debug on. The grouped prompt must carry the included properties of
	// every result and leave out the category property.
	debug, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{Concepts: []string{"Australian animals"}, Limit: 3},
		Grouped: &generate.GroupedTask{
			Prompt:            task,
			IncludeProperties: []string{"answer", "question"},
			Debug:             true,
		},
	})
	if err != nil {
		t.Fatal(err)
	}
	fullPrompt := debug.Generative.DebugInfo.FullPrompt
	if len(debug.Objects) != 3 {
		t.Fatalf("got %d objects, want 3", len(debug.Objects))
	}
	for _, obj := range debug.Objects {
		for _, name := range []string{"answer", "question"} {
			value, _ := obj.Properties[name].(string)
			if value == "" || !strings.Contains(fullPrompt, value) {
				t.Fatalf("grouped prompt %q does not contain %s %q", fullPrompt, name, value)
			}
		}
		category, _ := obj.Properties["category"].(string)
		if category == "" || strings.Contains(fullPrompt, category) || strings.Contains(fullPrompt, "category") {
			t.Fatalf("grouped prompt %q contains the excluded category property (%q)", fullPrompt, category)
		}
	}
}

// TestGenerativeGroupedParameters passes query-time model options and asks for
// debug information with a grouped task.
func TestGenerativeGroupedParameters(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupJeopardyGenerative(t, client)
	defer client.Collections.Delete(ctx, "JeopardyQuestion")

	// START GenerativeGroupedParameters
	temperature := 0.1

	jeopardy := client.Collections.Use("JeopardyQuestion")
	response, err := jeopardy.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"Cute animals"},
			Limit:    3,
		},
		// highlight-start
		Grouped: &generate.GroupedTask{
			Prompt: "What do these animals have in common, if anything?",
			Debug:  true, // Return the full prompt sent to the model
			Provider: ollama.Generative{
				APIEndpoint: "http://ollama:11434",
				Model:       "llama3.2",
				Provider:    &ollama.Provider{Temperature: &temperature},
			},
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	// Print the generated response and the debug info.
	fmt.Printf("Grouped task result: %s\n", response.Generative.Text)
	fmt.Printf("Debug: %s\n", response.Generative.DebugInfo.FullPrompt)
	// END GenerativeGroupedParameters

	requireGenerated(t, "grouped task with parameters", response.Generative.Text)
	// Debug must return the grouped prompt, with the task and every result in it.
	fullPrompt := response.Generative.DebugInfo.FullPrompt
	if !strings.Contains(fullPrompt, "What do these animals have in common, if anything?") {
		t.Fatalf("debug prompt %q does not contain the grouped task", fullPrompt)
	}
	if len(response.Objects) != 3 {
		t.Fatalf("got %d objects, want 3", len(response.Objects))
	}
	for _, obj := range response.Objects {
		answer, _ := obj.Properties["answer"].(string)
		if answer == "" || !strings.Contains(fullPrompt, answer) {
			t.Fatalf("debug prompt %q does not contain the result %q", fullPrompt, answer)
		}
	}
}

// TestGenerativeDynamicRag sets the generative model integration at query time,
// on a collection that has no default generative model.
func TestGenerativeDynamicRag(t *testing.T) {
	ctx := context.Background()
	client := connectLocalGenerative(t)
	defer client.Close()

	setupWineReviewNV(t, client)
	defer client.Collections.Delete(ctx, "WineReviewNV")
	// NOT SHOWN: async indexing lets the vector index lag the object count.
	waitForNearText(t, client.Collections.Use("WineReviewNV"), []string{"a sweet German white wine"})

	// START GenerativeDynamicRag
	reviews := client.Collections.Use("WineReviewNV")
	response, err := reviews.Generate.NearText(ctx, generate.NearText{
		Query: &query.NearText{
			Concepts: []string{"a sweet German white wine"},
			Target:   query.VectorName("title_country"),
			Limit:    2,
		},
		Single: &generate.SinglePrompt{
			Prompt: "Translate this into German: {title}",
			// highlight-start
			Provider: ollama.Generative{
				APIEndpoint: "http://ollama:11434",
				Model:       "llama3.2",
			},
			// highlight-end
		},
		Grouped: &generate.GroupedTask{
			Prompt: "Summarize these reviews",
			// highlight-start
			Provider: ollama.Generative{
				APIEndpoint: "http://ollama:11434",
				Model:       "llama3.2",
			},
			// highlight-end
		},
	})
	if err != nil {
		// handle error
		panic(err)
	}

	for _, obj := range response.Objects {
		fmt.Printf("Properties: %v\n", obj.Properties)
		fmt.Printf("Single prompt result: %s\n", obj.Generative.Text)
	}
	fmt.Printf("Grouped task result: %s\n", response.Generative.Text)
	// END GenerativeDynamicRag

	if len(response.Objects) != 2 {
		t.Fatalf("got %d objects, want 2", len(response.Objects))
	}
	for _, obj := range response.Objects {
		requireGenerated(t, "dynamic single prompt", obj.Generative.Text)
	}
	requireGenerated(t, "dynamic grouped task", response.Generative.Text)
}

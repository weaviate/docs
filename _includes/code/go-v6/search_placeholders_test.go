package main

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/google/uuid"
	weaviate "github.com/weaviate/weaviate-go-client/v6"
	"github.com/weaviate/weaviate-go-client/v6/collections"
	"github.com/weaviate/weaviate-go-client/v6/data"
	"github.com/weaviate/weaviate-go-client/v6/query"
	"github.com/weaviate/weaviate-go-client/v6/query/filter"
	"github.com/weaviate/weaviate-go-client/v6/types"
)

// This file holds the geo-coordinate filter and a placeholder for an aggregate
// operation that the v6 Go client cannot run correctly yet. The placeholder
// region contains only a "Coming soon" line, and its test compiles and skips.

// Fixed, non-leading-zero ids for the Publication seed (see filterByIdSeedUUID).
var (
	geoNearID = uuid.MustParse("a7b8c9d0-e1f2-4a3b-8c4d-5e6f7a8b9c0d")
	geoFarID  = uuid.MustParse("b8c9d0e1-f2a3-4b4c-8d5e-6f7a8b9c0d1e")
)

// setupPublicationGeo (re)creates a Publication collection with a
// geoCoordinates property. One publication sits about 300 m from the query
// point and one sits in another country, so the 1000 m range matches only the
// first.
func setupPublicationGeo(t *testing.T, client *weaviate.Client) {
	t.Helper()
	ctx := context.Background()
	_ = client.Collections.Delete(ctx, "Publication")
	if _, err := client.Collections.Create(ctx, collections.Collection{
		Name: "Publication",
		Properties: []collections.Property{
			{Name: "name", DataType: collections.DataTypeText},
			{Name: "headquartersGeoLocation", DataType: collections.DataTypeGeoCoordinates},
		},
	}); err != nil {
		t.Fatalf("create Publication collection: %v", err)
	}
	publications := client.Collections.Use("Publication")
	if _, err := publications.Data.Insert(ctx,
		&data.Object{UUID: &geoNearID, Properties: map[string]any{
			"name":                    "De Volkskrant",
			"headquartersGeoLocation": types.GeoCoordinates{Latitude: 52.3932, Longitude: 4.8374},
		}},
		&data.Object{UUID: &geoFarID, Properties: map[string]any{
			"name":                    "The New York Times",
			"headquartersGeoLocation": types.GeoCoordinates{Latitude: 40.7561, Longitude: -73.9903},
		}},
	); err != nil {
		t.Fatalf("seed Publication: %v", err)
	}
	waitForCount(t, publications, 2)

	// The geo index is built asynchronously on the docs test instance. Poll a
	// range that covers both seeds until both are indexed.
	deadline := time.Now().Add(30 * time.Second)
	for {
		res, err := publications.Query.OverAll(ctx, query.OverAll{
			Filter: filter.Cond{
				Target:   "headquartersGeoLocation",
				Operator: filter.WithinGeoRange,
				Value:    filter.GeoRange(types.GeoCoordinates{Latitude: 52.39, Longitude: 4.84}, 20000000),
			},
		})
		if err == nil && len(res.Objects) == 2 {
			return
		}
		if time.Now().After(deadline) {
			t.Fatalf("geo index did not cover the Publication seed in time (err %v)", err)
		}
		time.Sleep(200 * time.Millisecond)
	}
}

// TestFilterByGeolocation filters objects by distance from a coordinate.
func TestFilterByGeolocation(t *testing.T) {
	ctx := context.Background()
	client := connectLocal(t)
	defer client.Close()

	setupPublicationGeo(t, client)
	defer client.Collections.Delete(ctx, "Publication")

	// START GeoFilter
	publications := client.Collections.Use("Publication")

	response, err := publications.Query.OverAll(ctx, query.OverAll{
		// highlight-start
		Filter: filter.Cond{
			Target:   "headquartersGeoLocation",
			Operator: filter.WithinGeoRange,
			Value: filter.GeoRange(
				types.GeoCoordinates{Latitude: 52.39, Longitude: 4.84},
				1000, // In meters
			),
		},
		// highlight-end
	})
	if err != nil {
		// handle error
		panic(err)
	}

	for _, obj := range response.Objects {
		fmt.Println(obj.Properties) // Inspect returned objects
	}
	// END GeoFilter

	if len(response.Objects) != 1 || response.Objects[0].UUID != geoNearID {
		t.Fatalf("geo filter returned %d objects, want only %s: %+v", len(response.Objects), geoNearID, response.Objects)
	}
}

// TestAggregateWhereFilter is a placeholder. At v6.0.0-rc.0 aggregate.OverAll
// has no filter, and a Filter on the query of Aggregate.NearText or
// Aggregate.Hybrid is dropped: an impossible filter still counts 6 of 6 objects.
func TestAggregateWhereFilter(t *testing.T) {
	t.Skip("fails at v6.0.0-rc.0: aggregation silently ignores a filter (an impossible filter still counts every object)")

	// TODO[g-despot]: filtered aggregation snippet pending v6 client support
	// START AggregateWhereFilter
	// Coming soon
	// END AggregateWhereFilter
}

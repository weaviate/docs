---
title: Compression
sidebar_position: 5
image: og/docs/configuration.jpg
# tags: ['configuration', 'compression', 'pq']
---

Uncompressed vectors can be large. Compressed vectors lose some information, but they use fewer resources and can be very cost effective.

## Vector quantization

To balance resource costs and system performance, consider one of these options:

- **[Rotational Quantization (RQ)](rq-compression.md)** (_recommended_)
- **[Product Quantization (PQ)](pq-compression.md)**
- **[Binary Quantization (BQ)](bq-compression.md)**
- **[Scalar Quantization (SQ)](sq-compression.md)**

You can also [disable quantization](uncompressed.md) for a collection.

## Default quantization {#default-quantization}

Self-hosted Weaviate applies no vector compression by default. Starting with `v1.33`, you can set a default quantization for new collections using the [`DEFAULT_QUANTIZATION`](/deploy/configuration/env-vars#DEFAULT_QUANTIZATION) environment variable. When set (e.g., to 8-bit [RQ quantization](/weaviate/configuration/compression/rq-compression)), all newly created collections will use that quantization setting.

- The default applies only when a collection is created. It does not change existing collections.
- To keep a new collection out of the default, set `skipDefaultQuantization` in the collection's vector index configuration when you create it. Changing it later has no effect.
- The stored collection definition records whether the default was applied.
- Default quantization won't be applied to a collection if the index type isn't supported (for example PQ and SQ aren't supported for the flat index).
- Once set on a collection, quantization can't be disabled.

On Weaviate Cloud, the database's [optimization profile](/cloud/manage-clusters/create#optimization-profile) sets the default. `Cost Optimized`, the profile of free databases, uses the HFresh vector index. `Performance Optimized` uses the HNSW vector index with 8-bit RQ. See [default settings](/cloud/manage-clusters/default-settings).

## Multi-vector encoding

Aside from quantization, Weaviate also offers encodings for multi-vector embeddings:

- **[MUVERA encoding](./multi-vectors.md)**

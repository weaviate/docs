---
title: DigitalOcean + Weaviate
sidebar_position: 10
image: og/docs/model-provider-integrations.jpg
# tags: ['model providers', 'digitalocean']
---

<!-- Note: for images, use https://docs.google.com/presentation/d/15opIcJuaIjEEcs_1Zm8B6pccox2p7_MHSjCnRv4dPfU/edit?usp=sharing -->

[DigitalOcean's Serverless Inference](https://docs.digitalocean.com/products/inference/how-to/use-serverless-inference/) hosts a curated set of open-weight embedding, reranker and language models behind a single OpenAI-compatible API. Weaviate integrates with DigitalOcean's embedding, rerank and chat completions endpoints so you can vectorize, search, rerank, and generate over your data using DigitalOcean-hosted models directly from your Weaviate instance.

:::note
Looking to *host* Weaviate on DigitalOcean? See [DigitalOcean Managed Weaviate](/deploy/installation-guides/digitalocean).
:::

## Integrations with DigitalOcean

### Embedding models for vector search

![Embedding integration illustration](../_includes/integration_digitalocean_embedding.png)

DigitalOcean Serverless Inference exposes embedding models (e.g. `qwen3-embedding-0.6b`) over an OpenAI-compatible `/v1/embeddings` API at `https://inference.do-ai.run`.

[Weaviate integrates with DigitalOcean's embedding models](./embeddings.md) through the `text2vec-digitalocean` vectorizer module. Configure a vector index to use a DigitalOcean model and Weaviate generates embeddings for imports, vector searches, and hybrid searches automatically.

[DigitalOcean embedding integration page](./embeddings.md)

### Generative AI models for RAG

![Single prompt RAG integration generates individual outputs per search result](../_includes/integration_digitalocean_rag_single.png)

DigitalOcean Serverless Inference exposes chat models (e.g. `llama-4-maverick`) over an OpenAI-compatible `/v1/chat/completions` API at `https://inference.do-ai.run`.

[Weaviate integrates with DigitalOcean's generative models](./generative.md) through the `generative-digitalocean` module. Configure a collection to use a DigitalOcean model and Weaviate performs retrieval augmented generation (RAG) over your search results automatically.

[DigitalOcean generative integration page](./generative.md)

### Reranker models

DigitalOcean Serverless Inference exposes reranker models (e.g. `bge-reranker-v2-m3`) over a `/v1/rerank` API at `https://inference.do-ai.run`.

[Weaviate integrates with DigitalOcean's reranker models](./reranker.md) through the `reranker-digitalocean` module. Configure a collection to use a DigitalOcean reranker and Weaviate reorders the results of any search with it.

[DigitalOcean reranker integration page](./reranker.md)

## Summary

These integrations let you leverage DigitalOcean's hosted embedding, generative and reranker models from Weaviate without managing inference infrastructure yourself.

## Get started

Generate an API key in the [DigitalOcean Cloud console](https://cloud.digitalocean.com/) and supply it to Weaviate via the `DIGITALOCEAN_APIKEY` environment variable or the `X-Digitalocean-Api-Key` request header. The same key serves all three integrations. Then see the integration pages:

- [Text Embeddings](./embeddings.md)
- [Generative AI](./generative.md)
- [Reranker](./reranker.md)

## Questions and feedback

import DocsFeedback from '/_includes/docs-feedback.mdx';

<DocsFeedback/>

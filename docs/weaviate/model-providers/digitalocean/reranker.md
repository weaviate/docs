---
title: Reranker
description: "Weaviate's integration with DigitalOcean's Serverless Inference API allows you to rerank search results with DigitalOcean-hosted models directly from Weaviate."
sidebar_position: 70
image: og/docs/model-provider-integrations.jpg
# tags: ['model providers', 'digitalocean', 'reranking']
---

# DigitalOcean Reranker Models with Weaviate

import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyConnect from '!!raw-loader!../_includes/provider.connect.py';
import PyCode from '!!raw-loader!../_includes/provider.reranker.py';

Weaviate's integration with [DigitalOcean's Serverless Inference](https://docs.digitalocean.com/products/inference/how-to/use-serverless-inference/) allows you to access their reranker models' capabilities directly from Weaviate.

[Configure a Weaviate collection](#configure-the-reranker) to use a DigitalOcean reranker model, and Weaviate will use the specified model and your DigitalOcean API key to rerank search results.

This two-step process involves Weaviate first performing a search and then reranking the results using the specified model.

:::info Code examples are Python-only for now
Examples for the other client languages will follow.
:::

## Requirements

### Weaviate configuration

Your Weaviate instance must be configured with the DigitalOcean reranker integration (`reranker-digitalocean`) module.

:::info Added in `v1.39.18`, `v1.40.11`, and `v1.41.2`
:::

<details>
  <summary>For Weaviate Cloud (WCD) users</summary>

This integration is enabled by default on Weaviate Cloud (WCD) instances.

</details>

<details>
  <summary>For self-hosted users</summary>

- Check the [cluster metadata](/deploy/configuration/status.md#cluster-metadata) to verify if the module is enabled.
- Follow the [how-to configure modules](../../configuration/modules.md) guide to enable the module in Weaviate.

</details>

### API credentials

You must provide a valid DigitalOcean API key to Weaviate for this integration. Generate one in the [DigitalOcean Cloud console](https://cloud.digitalocean.com/) and supply it via one of:

- Set the `DIGITALOCEAN_APIKEY` environment variable on the Weaviate server.
- Provide the `X-Digitalocean-Api-Key` header at request time, as shown below.

The same key serves the DigitalOcean [embedding](./embeddings.md) and [generative](./generative.md) integrations.

<FilteredTextBlock
  text={PyConnect}
  startMarker="# START DigitalOceanInstantiation"
  endMarker="# END DigitalOceanInstantiation"
  language="py"
/>

## Configure the reranker

import MutableRerankerConfig from '/_includes/mutable-reranker-config.md';

<MutableRerankerConfig />

Configure a Weaviate collection to use a DigitalOcean reranker model as follows:

<FilteredTextBlock
  text={PyCode}
  startMarker="# START RerankerDigitalOceanBasic"
  endMarker="# END RerankerDigitalOceanBasic"
  language="py"
/>

### Select a model

You can specify [a model](#available-models) for Weaviate to use, as shown in the following configuration example:

<FilteredTextBlock
  text={PyCode}
  startMarker="# START RerankerDigitalOceanCustomModel"
  endMarker="# END RerankerDigitalOceanCustomModel"
  language="py"
/>

If you do not set a model, Weaviate uses the [server default](#available-models).

## Header parameters

You can provide the API key as well as some optional parameters at runtime through additional headers in the request. The following headers are available:

- `X-Digitalocean-Api-Key`: The DigitalOcean API key.
- `X-Digitalocean-Baseurl`: The base URL to use (e.g. a proxy) instead of the default DigitalOcean URL.

`X-Digitalocean-Api-Key` takes precedence over the `DIGITALOCEAN_APIKEY` environment variable. The API key is never part of the collection configuration.

`X-Digitalocean-Baseurl` takes precedence over the `baseURL` in the collection configuration. If neither is set, Weaviate uses `https://inference.do-ai.run`. Provide an API root rather than a full endpoint path, because Weaviate appends `/v1/rerank` to it.

Weaviate sends the server's `DIGITALOCEAN_APIKEY` only to the default DigitalOcean URL. If you point the request at another base URL, also provide your own key in `X-Digitalocean-Api-Key`.

Provide the headers as shown in the [API credentials examples](#api-credentials) above.

## Reranking query

Once the reranker is configured, Weaviate performs [reranking operations](../../search/rerank.md) using the specified DigitalOcean model.

More specifically, Weaviate performs an initial search, then reranks the results using the specified model.

Any search in Weaviate can be combined with a reranker to perform reranking operations.

From `v1.41`, the rerank query is required. See [rerank query requirements](../../search/rerank.md#rerank-query-requirements) for the checks that run before the search.

<FilteredTextBlock
  text={PyCode}
  startMarker="# START RerankerQueryExample"
  endMarker="# END RerankerQueryExample"
  language="py"
/>

The rerank scores are raw model outputs, so they can be negative. Only their order matters.

## References

### Available models

When the server has a DigitalOcean API key, Weaviate checks the model name against the `GET /v1/models` list for that account when you create the collection. Without a server-side key, Weaviate skips this check, and DigitalOcean rejects an unknown model at request time.

The server default is `bge-reranker-v2-m3`. To change the default for collections that do not set a model, set the `DIGITALOCEAN_RERANKER_DEFAULT_MODEL` environment variable on the Weaviate server.

To list the models your account can use, query `GET /v1/models` on the inference endpoint. See the [DigitalOcean Serverless Inference guide](https://docs.digitalocean.com/products/inference/how-to/use-serverless-inference/) for the list of available models.

### Request size

Weaviate sends the search results to DigitalOcean in batches of up to 100 documents per request, and merges the scores. You do not need to split large result sets yourself.

## Further resources

### Other integrations

- [DigitalOcean embedding models + Weaviate](./embeddings.md)
- [DigitalOcean generative models + Weaviate](./generative.md)
- [Weaviate model providers overview](../index.md)

### Code examples

Once the integrations are configured at the collection, the data management and search operations in Weaviate work identically to any other collection. See the following model-agnostic examples:

- The [How-to: Manage collections](../../manage-collections/index.mdx) and [How-to: Manage objects](../../manage-objects/index.mdx) guides show how to perform data operations (i.e. create, read, update, delete collections and objects within them).
- The [How-to: Query & Search](../../search/index.mdx) guides show how to perform search operations (i.e. vector, keyword, hybrid) as well as retrieval augmented generation.
- [Recipe: Retrieve, rerank and generate with DigitalOcean](https://github.com/weaviate/recipes/tree/main/weaviate-features/model-providers/digitalocean)

### References

- [DigitalOcean Serverless Inference documentation](https://docs.digitalocean.com/products/inference/how-to/use-serverless-inference/)

## Questions and feedback

import DocsFeedback from '/_includes/docs-feedback.mdx';

<DocsFeedback/>

---
title: Reranker
description: OpenAI Reranker Model Provider
sidebar_position: 70
image: og/docs/integrations/provider_integrations_openai.jpg
# tags: ['model providers', 'openai', 'reranking']
---

# OpenAI Reranker Models with Weaviate

:::info Azure OpenAI
The OpenAI reranker integration does not support Azure OpenAI.
:::

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import FilteredTextBlock from '@site/src/components/Documentation/FilteredTextBlock';
import PyCode from '!!raw-loader!../_includes/provider.reranker.decision.py';

Weaviate's integration with OpenAI's APIs allows you to access their models' capabilities directly from Weaviate.

[Configure a Weaviate collection](#configure-the-reranker) to use an OpenAI reranker model, and Weaviate will use the specified model and your OpenAI API key to rerank search results.

This two-step process involves Weaviate first performing a search and then reranking the results using the specified model.

OpenAI's reranker models are decision models. The rerank query is a condition, such as "The customer is about to churn". The rerank score is the probability that the condition holds, from 0 to 1. See [Decision models](../../concepts/reranking.md#decision-models) to learn how to write a condition.

![Reranker integration illustration](../_includes/integration_openai_reranker.png)

## Requirements

### Weaviate configuration

Your Weaviate instance must be configured with the OpenAI reranker integration (`reranker-openai`) module. This module is available from Weaviate `v1.41`.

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

You must provide a valid OpenAI API key to Weaviate for this integration. Go to [OpenAI](https://openai.com/) to sign up and obtain an API key.

Provide the API key to Weaviate using one of the following methods:

- Set the `OPENAI_APIKEY` environment variable that is available to Weaviate.
- Provide the API key at runtime, as shown in the examples below.

<Tabs className="code" groupId="languages">

 <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START OpenAIDecisionInstantiation"
      endMarker="# END OpenAIDecisionInstantiation"
      language="py"
    />
  </TabItem>

</Tabs>

## Configure the reranker

You can update the reranker configuration of an existing collection. See [Update the reranker model integration](/weaviate/manage-collections/generative-reranker-models#update-the-reranker-model-integration).

Configure a Weaviate collection to use an OpenAI reranker model as follows:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RerankerOpenAIDecisionBasic"
      endMarker="# END RerankerOpenAIDecisionBasic"
      language="py"
    />
  </TabItem>

</Tabs>

### Select a model

You can specify which [model](#available-models) Weaviate uses, as shown in the following configuration example:

<Tabs className="code" groupId="languages">
  <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RerankerOpenAIDecisionCustomModel"
      endMarker="# END RerankerOpenAIDecisionCustomModel"
      language="py"
    />
  </TabItem>

</Tabs>

The [default model](#available-models) is used if no model is specified.

## Header parameters

You can provide the API key as well as some optional parameters at runtime through additional headers in the request. The following headers are available:

- `X-Openai-Api-Key`: The OpenAI API key.
- `X-Openai-Baseurl`: The base URL to use (e.g. a proxy) instead of the default OpenAI URL. Give the host only. Weaviate appends the API path.
- `X-Openai-Organization`: The OpenAI organization ID.

Any additional headers provided at runtime will override the existing Weaviate configuration.

From `v1.41.1`, Weaviate sends the API key from its environment only to the default OpenAI URL or to an origin listed in `MODULES_ALLOWED_BASE_URLS`. This affects custom base URLs as follows:

- A request that sets `X-Openai-Baseurl` to a URL other than the collection's base URL must also send `X-Openai-Api-Key`.
- A collection with a custom base URL needs an API key other than the server's own in `X-Openai-Api-Key` with each request, unless the origin of that URL is listed in the [`MODULES_ALLOWED_BASE_URLS`](/weaviate/model-providers/index.md#custom-base-urls) environment variable.

Provide the headers as shown in the [API credentials examples](#api-credentials) above.

## Reranking query

Once the reranker is configured, Weaviate performs [reranking operations](../../search/rerank.md) using the specified OpenAI model.

More specifically, Weaviate performs an initial search, then reranks the results using the specified model.

Any search in Weaviate can be combined with a reranker to perform reranking operations.

The rerank query is required. See [rerank query requirements](../../search/rerank.md#rerank-query-requirements) for the checks that run before the search.

![Reranker integration illustration](../_includes/integration_openai_reranker.png)

<Tabs className="code" groupId="languages">

 <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RerankerDecisionQuery"
      endMarker="# END RerankerDecisionQuery"
      language="py"
    />
  </TabItem>

</Tabs>

:::caution Reranking can send many billed requests
Weaviate sends one billed request to OpenAI for each distinct, nonblank value of the rerank property on the page. Duplicate values share a request. Blank values are skipped. A query can rerank at most 1,000 distinct, nonblank values. A larger page fails before any request is sent.
:::

The reranker does not remove results. Every object stays on the page, sorted by rerank score. To keep only the objects where the condition holds, filter on the score yourself:

<Tabs className="code" groupId="languages">

 <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RerankerDecisionThreshold"
      endMarker="# END RerankerDecisionThreshold"
      language="py"
    />
  </TabItem>

</Tabs>

The model can also judge images. Each image must be a PNG, JPEG, GIF or WebP image of at most 20 MiB. If an image breaks a limit, the search fails before any request is sent to OpenAI. Rerank on a `blob` property that holds a base64-encoded image:

<Tabs className="code" groupId="languages">

 <TabItem value="py" label="Python">
    <FilteredTextBlock
      text={PyCode}
      startMarker="# START RerankerDecisionImage"
      endMarker="# END RerankerDecisionImage"
      language="py"
    />
  </TabItem>

</Tabs>

## References

### Available models

The server default is `gpt-6-luna`. It is currently the only model that the OpenAI Decisions API supports. Weaviate does not validate the model name.

See the [OpenAI decisions guide](https://developers.openai.com/api/docs/guides/decisions) for details.

## Further resources

### Other integrations

- [OpenAI text embedding models + Weaviate](./embeddings.md).
- [OpenAI generative models + Weaviate](./generative.md).

### Code examples

The [Pokédex decision reranker notebook](https://github.com/weaviate/recipes/blob/main/weaviate-features/reranking/decision-models/pokedex-decision-reranker.ipynb) reranks text search results by a condition on each object's image.

Once the integrations are configured at the collection, the data management and search operations in Weaviate work identically to any other collection. See the following model-agnostic examples:

- The [How-to: Manage collections](../../manage-collections/index.mdx) and [How-to: Manage objects](../../manage-objects/index.mdx) guides show how to perform data operations (i.e. create, read, update, delete collections and objects within them).
- The [How-to: Query & Search](../../search/index.mdx) guides show how to perform search operations (i.e. vector, keyword, hybrid) as well as retrieval augmented generation.

### References

- OpenAI [Decisions API documentation](https://developers.openai.com/api/reference/resources/decisions/methods/create)

## Questions and feedback

import DocsFeedback from '/_includes/docs-feedback.mdx';

<DocsFeedback/>

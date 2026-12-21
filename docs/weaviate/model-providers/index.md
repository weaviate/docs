---
title: Model provider integrations
sidebar_position: 50
image: og/docs/model-provider-integrations.jpg
# tags: ['getting started', 'model providers', 'integrations']
---

Weaviate integrates with a variety of [self-hosted](#locally-hosted) and [API-based](#api-based) models from a range of providers.

This enables an enhanced developed experience, such as the ability to:

- Import objects directly into Weaviate without having to manually specify embeddings, and
- Build an integrated retrieval augmented generation (RAG) pipeline with generative AI models.

## Model provider integrations

### API-based

| Model provider | Embeddings | Generative AI | Others |
| --- | --- | --- | --- |
| [Anthropic](./anthropic/index.md) | - | [Text](./anthropic/generative.md) | - |
| [Anyscale](./anyscale/index.md) | - | [Text](./anyscale/generative.md) | - |
| [AWS](./aws/index.md) | [Text](./aws/embeddings.md), [Multimodal](./aws/embeddings-multimodal.md) | [Text](./aws/generative.md) | - |
| [Cohere](./cohere/index.md) | [Text](./cohere/embeddings.md), [Multimodal](./cohere/embeddings-multimodal.md) | [Text](./cohere/generative.md) | [Reranker](./cohere/reranker.md) |
| [Contextual AI](./contextualai/index.md) | - | [Text](./contextualai/generative.md) | [Reranker](./contextualai/reranker.md) |
| [Databricks](./databricks/index.md) | [Text](./databricks/embeddings.md) | [Text](./databricks/generative.md) | - |
| [DeepSeek](./deepseek/index.md) | - | [Text](./deepseek/generative.md) | - |
| [DigitalOcean](./digitalocean/index.md) | [Text](./digitalocean/embeddings.md) | [Text](./digitalocean/generative.md) | [Reranker](./digitalocean/reranker.md) |
| [FriendliAI](./friendliai/index.md) | - | [Text](./friendliai/generative.md) | - |
| [Google](./google/index.md) | [Text](./google/embeddings.md), [Multimodal](./google/embeddings-multimodal.md) | [Text](./google/generative.md) | - |
| [Hugging Face](./huggingface/index.md) | [Text](./huggingface/embeddings.md) | - | - |
| [Jina AI](./jinaai/index.md) | [Text](./jinaai/embeddings.md), [Multimodal](./jinaai/embeddings-multimodal.md) | - | [Reranker](./jinaai/reranker.md) |
| [Meta](./meta/index.md) | - | [Text](./meta/generative.md) | - |
| [Mistral](./mistral/index.md) | [Text](./mistral/embeddings.md) | [Text](./mistral/generative.md) | - |
| [Morph](./morph/index.md) | [Text](./morph/embeddings.md) | - | - |
| [NVIDIA](./nvidia/index.md) | [Text](./nvidia/embeddings.md), [Multimodal](./nvidia/embeddings-multimodal.md) | [Text](./nvidia/generative.md) | [Reranker](./nvidia/reranker.md) |
| [OpenAI](./openai/index.md) | [Text](./openai/embeddings.md) | [Text](./openai/generative.md) | [Reranker (decision model)](./openai/reranker.md) |
| [Azure OpenAI](./openai-azure/index.md) | [Text](./openai-azure/embeddings.md) | [Text](./openai-azure/generative.md) | - |
| [TwelveLabs](./twelvelabs/index.md) | [Multimodal](./twelvelabs/embeddings-multimodal.md) | - | - |
| [TypeSafe AI](./typesafeai/index.md) | - | - | [Reranker (decision model)](./typesafeai/reranker.md) |
| [Voyage AI](./voyageai/index.md) | [Text](./voyageai/embeddings.md), [Multimodal](./voyageai/embeddings-multimodal.md) | - | [Reranker](./voyageai/reranker.md) |
| [Weaviate](./weaviate/index.md) | [Text](./weaviate/embeddings.md), [Multimodal](./weaviate/embeddings-multimodal.md) | - | - |
| [xAI](./xai/index.md) | - | [Text](./xai/generative.md) | - |

#### Enable all API-based modules

All API-based model integrations are available by default starting with Weaviate `v1.33`.

To opt out, for example in an air-gapped or otherwise restricted deployment, set the [`API_BASED_MODULES_DISABLED` environment variable](/deploy/configuration/env-vars#API_BASED_MODULES_DISABLED) to `true`. Weaviate then loads only the modules that you list in [`ENABLE_MODULES`](/deploy/configuration/env-vars#ENABLE_MODULES). This variable was added in `v1.33`.

For releases before `v1.33`, enable all API-based modules by setting the [`ENABLE_API_BASED_MODULES` environment variable](/deploy/configuration/env-vars#ENABLE_API_BASED_MODULES) to `true`. Weaviate stopped reading that variable in `v1.33`.

### Locally hosted

| Model provider                             | Embeddings                                                                                         | Generative AI                  | Others                                 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------ | -------------------------------------- |
| [GPT4All (Deprecated)](./gpt4all/index.md) | [Text (Deprecated)](./gpt4all/embeddings.md)                                                       | -                              | -                                      |
| [Hugging Face](./transformers/index.md)    | [Text](./transformers/embeddings.md), [Multimodal (CLIP)](./transformers/embeddings-multimodal.md) | -                              | [Reranker](./transformers/reranker.md) |
| [KubeAI](./kubeai/index.md)                | [Text](./kubeai/embeddings.md)                                                                     | -                              | -                                      |
| [Model2vec](./model2vec/index.md)          | [Text](./model2vec/embeddings.md)                                                                  | -                              | -                                      |
| [Meta ImageBind](./imagebind/index.md)     | [Multimodal](./imagebind/embeddings-multimodal.md)                                                 | -                              | -                                      |
| [Ollama](./ollama/index.md)                | [Text](./ollama/embeddings.md)                                                                     | [Text](./ollama/generative.md) | -                                      |

import AcademyAdmonition from '@site/src/components/AcademyAdmonition';

<AcademyAdmonition
  courseId="embedding-model-evaluation"
/>

## How does Weaviate generate embeddings?

When a model provider integration for embeddings is enabled, Weaviate automatically generates embeddings for objects that are added to the database.

This is done by providing the source data to the integration provider, which then returns the embeddings to Weaviate. The embeddings are then stored in the Weaviate Database.

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#4a5568',
    'primaryTextColor': '#2d3748',
    'primaryBorderColor': '#718096',
    'lineColor': '#718096',
    'secondaryColor': '#f7fafc',
    'tertiaryColor': '#edf2f7'
  }
}}%%

flowchart LR
    %% Style definitions
    classDef systemBox fill:#f7fafc,stroke:#3182ce,stroke-width:2px,color:#2d3748
    classDef weaviateBox fill:#f7fafc,stroke:#2d3748,stroke-width:2px,color:#2d3748
    classDef providerBox fill:#f7fafc,stroke:#48bb78,stroke-width:2px,color:#2d3748
    classDef component fill:white,stroke:#718096,stroke-width:1.5px,color:#2d3748,rx:6

    %% Model Provider section (leftmost)
    subgraph provider["Model Provider"]
        inference["🤖 Inference API /<br> Local Model"]
    end

    %% Weaviate section (middle)
    subgraph weaviate["Weaviate"]
        vectorizer["🔌 Model Provider<br> Integration"]
        core["⚡️ Data & vector store"]
    end

    %% User System (bottom)
    subgraph user["User System"]
        data["📄 Data"]
    end

    %% Connections
    data -->|"1\. Insert objects"| core
    core -->|"2\. Request vector"| vectorizer
    vectorizer -->|"3\. Request vector"| inference
    inference -->|"4\. Vector"| vectorizer
    vectorizer -->|"5\. Vector"| core

    %% Apply styles
    class user systemBox
    class weaviate weaviateBox
    class provider providerBox
    class data,core,vectorizer,inference component
```

Weaviate generates embeddings for objects as follows:

- Selects properties with `text` or `text[]` data types unless they are configured to be skipped
- Sorts properties in alphabetical (a-z) order before concatenating values
- Prepends the collection name if configured

:::note Case sensitivity
The string created above is sent to the model provider as is.

If you prefer the text to be lowercased, you can do so by setting the `LOWERCASE_VECTORIZATION_INPUT` environment variable.
The text is always lowercased for the `text2vec-contextionary` integration.
:::

## Rate limits for API-based embeddings

Model providers throttle how fast you can call them, so a large import often ends in `429` errors. To keep Weaviate inside your quota, tell it what the quota is with two request headers:

- `X-<Provider>-Ratelimit-RequestPM-Embedding`: the requests-per-minute limit
- `X-<Provider>-Ratelimit-TokenPM-Embedding`: the tokens-per-minute limit

`<Provider>` is the same name as in the API key header on the integration's page. A collection vectorized by Cohere, for example, takes `X-Cohere-Ratelimit-RequestPM-Embedding` next to `X-Cohere-Api-Key`. Set the headers when you connect, so every batch request carries them.

The values must be whole numbers. Weaviate falls back to the integration's own default if a header is missing or cannot be parsed.

The headers are read by the Cohere, Databricks, DigitalOcean, Jina AI, Mistral, OpenAI, Azure OpenAI, Voyage AI, and Weaviate Embeddings integrations. Other integrations ignore them.

## Custom base URLs and server-side API keys {#custom-base-urls}

:::info Added in `v1.39.18`, `v1.40.9`, and `v1.41.1`
:::

To protect the server's API keys, Weaviate sends an API key from its environment, such as `OPENAI_APIKEY`, only to the provider's default URL or to an origin listed in the `MODULES_ALLOWED_BASE_URLS` environment variable. The same rule applies when a request header carries the server's key.

This affects collections that set a custom base URL or endpoint and rely on an API key from the server environment. Their requests to the provider fail at import, at query time, and in generative and rerank calls, with an error like this one:

```text
custom base URL "https://proxy.example.com" needs the X-Openai-Api-Key header, or list it in MODULES_ALLOWED_BASE_URLS
```

In a batch import, each object reports the error.

To fix this, do one of the following:

- List the origin of the base URL in `MODULES_ALLOWED_BASE_URLS`, then restart each node. For a `baseURL` of `https://proxy.example.com/openai/v1`, the origin is `https://proxy.example.com`:

  ```bash
  MODULES_ALLOWED_BASE_URLS=https://proxy.example.com
  ```

- Send an API key other than the server's own in the provider's API key header with each request.

Weaviate applies this rule when it sends a request to the provider, not when a collection is created, updated, or restored.

### Base URLs set per request

:::info Added in `v1.39.18`, `v1.40.8`, and `v1.41.1`
:::

A request can set a base URL in a request header or at query time. If that base URL differs from the collection's base URL, or from the provider's default URL when the collection sets none, the request must also send the provider's API key header. Otherwise it fails. This rule applies even when the other base URL is listed in `MODULES_ALLOWED_BASE_URLS`. A difference only in the case of the scheme or host, or in a trailing slash, does not count. A different path does.

For OpenAI, a base URL in a request header fails with:

```text
X-Openai-Baseurl needs X-Openai-Api-Key: the server's key is sent only to the configured URL
```

A base URL or endpoint set at query time fails with:

```text
a baseURL or endpoint set in the query needs X-Openai-Api-Key: the server's key is sent only to the configured URL
```

### `MODULES_ALLOWED_BASE_URLS` format

The variable takes a comma-separated list of origins. An origin is a scheme, a host, and an optional port. For example:

```bash
MODULES_ALLOWED_BASE_URLS=https://proxy.example.com,http://10.0.0.5:8000
```

- Matching is exact on scheme, host, and port. `http` and `https` are different origins.
- There are no wildcards. Listing a domain does not cover its subdomains.
- Weaviate ignores the path of an entry.
- A default port (`443` for `https`, `80` for `http`) matches the same origin without a port.
- Weaviate ignores an invalid entry, such as one without a scheme or one with `*`. It does not log a message or fail to start.
- If the variable is empty, only the providers' default URLs receive server-side keys.

Each node reads the variable from its own environment. Set the same value on every node of a cluster.

The variable is independent of [`MODULES_VALIDATE_BASE_URL`](/deploy/configuration/env-vars/index.md#MODULES_VALIDATE_BASE_URL). Listing an origin does not exempt it from that check.

### Provider differences

- **Databricks**: There is no default URL. A token from `DATABRICKS_TOKEN` goes only to origins listed in `MODULES_ALLOWED_BASE_URLS`.
- **Azure OpenAI**: The default URL is `https://<resource-name>.openai.azure.com`, built from the resource name stored in the collection. A resource name in a request header that points elsewhere needs an API key other than the server's own in `X-Azure-Api-Key`, unless the target origin is listed in `MODULES_ALLOWED_BASE_URLS`.
- **OpenAI and Azure OpenAI**: Both `OPENAI_APIKEY` and `AZURE_APIKEY` count as server-side keys.
- **Hugging Face**: Weaviate also sends the key over `https` on port `443` to `huggingface.co`, `router.huggingface.co`, `api-inference.huggingface.co`, and Inference Endpoints under `*.endpoints.huggingface.cloud`.
- **KubeAI**: If you set `OPENAI_APIKEY`, list the KubeAI origin, such as `http://kubeai`, as described on the [KubeAI embeddings page](/weaviate/model-providers/kubeai/embeddings.md#api-credentials).
- **Google, AWS, and Weaviate Embeddings**: The variable does not apply to these integrations, or to the Jina AI, Voyage AI, and Contextual AI rerankers. They have no custom base URL setting that it governs.
- **Local model integrations (Ollama, transformers, and others)**: These read no API key from the environment, so Weaviate does not check them.

## Troubleshooting: a missing or misconfigured API key

Every API-based integration reports a missing key the same way. If the key is absent, the request fails with:

```
no api key found neither in request header: X-<Provider>-Api-Key nor in environment variable under <PROVIDER>_APIKEY
```

The API key is never part of the collection configuration, so supply it as a request header when you connect, or set the environment variable on the Weaviate server. A key in the header takes precedence over the environment variable.

If the error says a base URL needs the API key header, see [Custom base URLs and server-side API keys](#custom-base-urls).

## Questions and feedback

import DocsFeedback from '/\_includes/docs-feedback.mdx';

<DocsFeedback/>

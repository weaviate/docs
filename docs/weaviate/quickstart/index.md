---
title: "Quickstart: With Cloud resources"
image: og/docs/quickstart-tutorial.jpg
# tags: ['getting started']
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";
import SkipLink from "/src/components/SkipValidationLink";
import CardsSection from "/src/components/CardsSection";
import Tooltip from "/src/components/Tooltip";
import styles from "/src/components/CardsSection/styles.module.scss";

export const quickstartOptions = [
{
title: (
<>
Vectorize objects during import
<br />
(recommended)
</>
),
description:
"Import objects and vectorize them with the Weaviate Embeddings service.",
link: "?import=vectorization#create-a-collection",
icon: "fas fa-arrows-spin",
groupId: "import",
activeTab: "vectorization",
},
{
title: "Import vectors",
description: "Import pre-computed vector embeddings along with your data.",
link: "?import=custom-embeddings#create-a-collection",
icon: "fas fa-circle-nodes",
groupId: "import",
activeTab: "custom-embeddings",
},
];

Weaviate is an open-source vector database built to power AI applications. This quickstart guide will show you how to:

1. **Set up a collection** - Create a collection and import data into it.
2. **Search** - Perform a similarity (vector) search on your data.
3. **RAG** - Perform Retrieval Augmented Generation (RAG) with a generative model.
4. **Query Agent** - Get answers from your data by using a natural language prompt/question. <CloudOnlyBadge compact />

import KapaAI from "/src/components/KapaAI";

If you encounter any issues along the way or have additional questions, use the <KapaAI>Ask AI</KapaAI> feature.

import PromptStarter from "/src/components/PromptStarter";

<PromptStarter page="quickstart" promptDetails="quickstart_prompt" />

## Prerequisites

A **[Weaviate Cloud](https://console.weaviate.cloud/)** free database - you will need an admin **API key** and a **REST endpoint URL** to connect to your instance. See the instructions below for more info. If you don't want to use Weaviate Cloud, check out the [Local Quickstart](local.md) with Docker.

<details>
<summary>How to set up a free Weaviate Cloud database</summary>

Go to the [Weaviate Cloud console](https://console.weaviate.cloud) and create a free database as shown in the interactive example below.

<div
  style={{
    position: "relative",
    paddingBottom: "calc(54.10879629629629% + 50px)",
    height: 0,
  }}
>
  <iframe
    id="3r3vg6mcnp"
    src="https://app.guideflow.com/embed/3r3vg6mcnp"
    width="100%"
    height="100%"
    style={{ overflow: "hidden", position: "absolute", border: "none" }}
    scrolling="no"
    allow="clipboard-read; clipboard-write"
    webKitAllowFullScreen
    mozAllowFullScreen
    allowFullScreen
    allowTransparency="true"
  />
  <script
    src="https://app.guideflow.com/assets/opt.js"
    data-iframe-id="3r3vg6mcnp"
  ></script>
</div>

<br />

:::note

- Database provisioning typically takes 1-3 minutes.
- When the database is ready, Weaviate Cloud displays a checkmark (`✔️`) next to the database name.
- Note that Weaviate Cloud may add a random suffix to database names to ensure uniqueness.
- If you prefer a terminal, the [wcloud CLI](/cloud/manage-clusters/cli) creates a free database and prints the endpoint and API key.

:::

</details>

<details>
<summary>How to retrieve Weaviate Cloud credentials (`WEAVIATE_API_KEY` and `WEAVIATE_URL`)</summary>

After you create a Weaviate Cloud instance, you will need the:

- **REST Endpoint URL** and the
- **Administrator API Key**.

You can retrieve them both from the [WCD console](/go/console?utm_content=quickstart) as shown in the interactive example below.

<div
  style={{
    position: "relative",
    paddingBottom: "calc(54.10879629629629% + 50px)",
    height: 0,
  }}
>
  <iframe
    id="6kwn8ldczk"
    src="https://app.guideflow.com/embed/6kwn8ldczk"
    width="100%"
    height="100%"
    style={{ overflow: "hidden", position: "absolute", border: "none" }}
    scrolling="no"
    allow="clipboard-read; clipboard-write"
    webKitAllowFullScreen
    mozAllowFullScreen
    allowFullScreen
    allowTransparency="true"
  />
  <script
    src="https://app.guideflow.com/assets/opt.js"
    data-iframe-id="6kwn8ldczk"
  ></script>
</div>

<br />

:::info REST vs gRPC endpoints

Weaviate supports both REST and gRPC protocols. For Weaviate Cloud deployments, you only need to provide the REST endpoint URL - the client will automatically configure gRPC.

:::

Once you have the **REST Endpoint URL** and the **admin API key**, you can connect to your database, and work with Weaviate.

</details>

---

## Install a client library

Follow the instructions below to install one of the official client libraries, available in [Python](../client-libraries/python/index.mdx), [JavaScript/TypeScript](../client-libraries/typescript/index.mdx), [Go](../client-libraries/go/index.md), and [Java](../client-libraries/java/index.mdx).

import CodeClientInstall from "/\_includes/code/quickstart/clients.install.new.mdx";

<CodeClientInstall />

<details>
  <summary>Verify your setup</summary>

Before you create anything, you can also check that the client can reach your database:

import QuickstartIsReady from "/\_includes/code/quickstart/quickstart.short.is_ready.mdx";

<QuickstartIsReady />

Some common first errors include:

| What you see | What it means |
| --- | --- |
| `unauthorized: invalid api key` (HTTP 401) | The key is wrong or is not an admin key. Copy the **Admin** key from your database's **API keys** tab. |
| `Unfortunately, the gRPC health check against Weaviate could not be completed.` | The client reached REST but not gRPC. Check the endpoint format for your client: the Go and C# clients want a bare hostname, without `https://`. On a self-hosted instance, also check that port `50051` is published and not blocked. |
| `no vectorizer found for class "Movie"` | You ran a `nearText` query against a collection that has no vectorizer. Create the collection with a vectorizer, or query with `nearVector` and supply the vector yourself. |
| `no api key found neither in request header: ... nor in environment variable under ...` | The model provider key never reached Weaviate. Pass it in the connection headers, as in the [model provider](../model-providers/index.md) examples. |
| `Con004: The connection to Weaviate was not closed properly.` | The script finished without closing the client. Call `client.close()`, or use a context manager. |

</details>

---

## Step 1: Create a collection & import data {#create-a-collection}

There are two paths you can choose from when importing data:

<CardsSection items={quickstartOptions} className={styles.smallCards} />
<br />

<Tabs groupId="import" queryString="import" className="hidden-tabs">
<TabItem value="vectorization" label="Vectorize objects during import">

The following example creates a collection called `Movie`. The data will be vectorized with the <Tooltip content="Weaviate Embeddings is a managed embedding inference service for Weaviate Cloud users (embedding model provider). It generates vector embeddings for your data and queries directly from a Weaviate Cloud database instance." position="top"><span style={{ textDecoration: "underline", cursor: "help" }}>Weaviate Embeddings</span></Tooltip> model provider. You are also free to use any other available [embedding model provider](../model-providers/index.md).

import CreateCollection from "/\_includes/code/quickstart/quickstart.short.create_collection.mdx";

<CreateCollection />

</TabItem>
<TabItem value="custom-embeddings" label="Import vectors">

The following example creates a collection called `Movie`. The data should already contain the <Tooltip content="Vector embeddings generated by an embedding model (from a provider like OpenAI, Anthropic, etc.)." position="top"><span style={{ textDecoration: "underline", cursor: "help" }}>pre-computed vector embeddings</span></Tooltip>. This option is useful for when you are migrating data from a different vector database.

import CreateCollectionCustomVectors from "/\_includes/code/quickstart/quickstart.short.import_vectors.create_collection.mdx";

<CreateCollectionCustomVectors />

</TabItem>
</Tabs>

## Step 2: Semantic (vector) search {#semantic-search}

:::tip For production use

This step shows vector search on its own. For most applications, start with [hybrid search](../search/hybrid.md), which combines vector search with lexical or keyword (BM25) search for a "best of both worlds" performance.

:::

<Tabs groupId="import" queryString="import" className="hidden-tabs">
<TabItem value="vectorization" label="Vectorize objects during import">

Semantic search finds results based on meaning. This is called `nearText` in Weaviate. The following example searches for 2 objects (_limit_) whose meaning is most similar to that of `sci-fi`.

import QueryNearText from "/\_includes/code/quickstart/quickstart.short.query.neartext.mdx";

<QueryNearText />

</TabItem>
<TabItem value="custom-embeddings" label="Import vectors">

Semantic search finds results based on meaning. This is called `nearVector` in Weaviate. The following example searches for 2 objects (_limit_) whose vector is most similar to the query vector.

import QueryNearVectorImportVectors from "/\_includes/code/quickstart/quickstart.short.import_vectors.query.nearvector.mdx";

<QueryNearVectorImportVectors />

</TabItem>
</Tabs>

<details>

<summary>Example response</summary>

```json
{
  "genre": "Science Fiction",
  "title": "The Matrix",
  "description": "A computer hacker learns about the true nature of reality and his role in the war against its controllers."
}
{
  "genre": "Fantasy",
  "title": "The Lord of the Rings: The Fellowship of the Ring",
  "description": "A meek Hobbit and his companions set out on a perilous journey to destroy a powerful ring and save Middle-earth."
}
```

</details>

## Step 3: Retrieval augmented generation (RAG)

:::note Requirement: Claude API key
For Retrieval Augmented Generation (RAG) in this step, you will need a [Claude API key](https://console.anthropic.com/settings/keys). You can also use another generative [model provider](/weaviate/model-providers) instead.
:::

<Tabs groupId="import" queryString="import" className="hidden-tabs">
<TabItem value="vectorization" label="Vectorize objects during import">

Retrieval augmented generation (RAG), also called generative search, works by prompting a large language model (LLM) with a combination of a _user query_ and _data retrieved from a database_.

The following example combines the semantic search for the query `sci-fi` with a prompt to generate a tweet using the Anthropic generative model ([`generative-anthropic`](../model-providers/anthropic/generative.md)).

import QueryRAG from "/\_includes/code/quickstart/quickstart.short.query.rag.mdx";

<QueryRAG />

</TabItem>
<TabItem value="custom-embeddings" label="Import vectors">

Retrieval augmented generation (RAG), also called generative search, works by prompting a large language model (LLM) with a combination of a _user query_ and _data retrieved from a database_.

The following example combines the vector similarity search with a prompt to generate a tweet using the Anthropic generative model ([`generative-anthropic`](../model-providers/anthropic/generative.md)).

import QueryRAGCustomVectors from "/\_includes/code/quickstart/quickstart.short.import-vectors.query.rag.mdx";

<QueryRAGCustomVectors />

</TabItem>
</Tabs>

<details>

<summary>Example response</summary>

```json
🕶️ Unplug from the system & join Neo's journey 💊🐰

"The Matrix" will blow your mind 🤯 as reality unravels 🌀

Kung-fu, slow-mo & mind-bending sci-fi 🥋🕴️

Are you ready to see how deep the rabbit hole goes? 🔴🔵 #TheMatrix #WakeUp
```

</details>

## Step 4: Query Agent

<CloudOnlyBadge />

The [Weaviate Query Agent](/query-agent/index.md) is a pre-built agentic service designed to answer natural language queries based on the data stored in Weaviate Cloud. The user simply provides a prompt/question in natural language, and the Query Agent takes care of all intervening steps to provide an answer.

import QueryAgentQuickstart from "/\_includes/code/quickstart/quickstart.short.query-agent.mdx";

<QueryAgentQuickstart />

Here is the printed response:

```json
Movie: The Matrix - A computer hacker learns about the true nature of reality and his role in the war against its controllers.
```

## Next steps

import NextSteps from "/\_includes/quickstart.short.nextsteps.mdx";

<NextSteps />

## Questions and feedback

import DocsFeedback from "/\_includes/docs-feedback.mdx";

<DocsFeedback />

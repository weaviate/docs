// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  getStartedSidebar: [
    {
      type: "doc",
      id: "weaviate/index",
      label: "Introduction",
    },
    {
      type: "category",
      label: "Quickstart",
      link: {
        type: "doc",
        id: "weaviate/quickstart/index",
      },
      items: ["weaviate/quickstart/local"],
    },
    {
      type: "link",
      label: "Installation",
      href: "https://docs.weaviate.io/deploy",
    },
    {
      type: "category",
      label: "Connect to Weaviate",
      link: {
        type: "doc",
        id: "weaviate/connections/index",
      },
      items: [
        {
          type: "doc",
          id: "weaviate/connections/connect-cloud",
          customProps: {
            cloudOnly: true,
          },
        },
        "weaviate/connections/connect-local",
        "weaviate/connections/connect-custom",
        "weaviate/connections/connect-embedded",
        {
          type: "doc",
          id: "weaviate/connections/connect-query",
          customProps: {
            cloudOnly: true,
          },
        },
      ],
    },
    {
      type: "category",
      label: "Starter guides",
      link: {
        type: "doc",
        id: "weaviate/starter-guides/index",
      },
      items: [
        "weaviate/starter-guides/which-weaviate",
        "weaviate/starter-guides/custom-vectors",
        "weaviate/starter-guides/generative",
        {
          type: "category",
          label: "Managing collections",
          link: {
            type: "doc",
            id: "weaviate/starter-guides/managing-collections/index",
          },
          items: [
            "weaviate/starter-guides/managing-collections/collections-scaling-limits",
          ],
        },
        {
          type: "category",
          label: "Managing resources (hot, warm, cold)",
          link: {
            type: "doc",
            id: "weaviate/starter-guides/managing-resources/index",
          },
          items: [
            "weaviate/starter-guides/managing-resources/compression",
            "weaviate/starter-guides/managing-resources/indexing",
            "weaviate/starter-guides/managing-resources/tenant-states",
          ],
        },
      ],
    },
    {
      type: "category",
      label: "Best practices",
      link: {
        type: "doc",
        id: "weaviate/best-practices/index",
      },
      items: [],
    },
    {
      type: "category",
      label: "AI-assisted (vibe) coding",
      collapsed: true,
      link: {
        type: "doc",
        id: "weaviate/best-practices/code-generation",
      },
      items: [
        {
          type: "ref",
          id: "weaviate/configuration/mcp-server",
          label: "Weaviate MCP Server",
        },
        "weaviate/mcp/docs-mcp-server",
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "link",
      label: "Integration ecosystem",
      href: "https://weaviate.io/product/integrations",
    },
    {
      type: "link",
      label: "Concepts & architecture",
      href: "https://academy.weaviate.io/courses/wa050-py",
      customProps: {
        academyOnly: true,
      },
    },
  ],
  modelProvidersSidebar: [
    {
      type: "category",
      label: "Model provider integrations",
      className: "sidebar-main-category",
      collapsible: false,
      link: {
        type: "doc",
        id: "weaviate/model-providers/index",
      },
      items: [
        {
          type: "category",
          label: "API-based providers",
          collapsed: true,
          collapsible: true,
          className: "sidebar-item",
          items: [
            {
              type: "category",
              label: "Weaviate",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/weaviate/index",
              },
              customProps: {
                cloudOnly: true,
              },
              items: [
                "weaviate/model-providers/weaviate/embeddings",
                "weaviate/model-providers/weaviate/embeddings-multimodal",
              ],
            },
            {
              type: "category",
              label: "Anthropic",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/anthropic/index",
              },
              items: ["weaviate/model-providers/anthropic/generative"],
            },
            {
              type: "category",
              label: "Anyscale",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/anyscale/index",
              },
              items: ["weaviate/model-providers/anyscale/generative"],
            },
            {
              type: "category",
              label: "AWS",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/aws/index",
              },
              items: [
                "weaviate/model-providers/aws/embeddings",
                "weaviate/model-providers/aws/embeddings-multimodal",
                "weaviate/model-providers/aws/generative",
              ],
            },
            {
              type: "category",
              label: "Cohere",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/cohere/index",
              },
              items: [
                "weaviate/model-providers/cohere/embeddings",
                "weaviate/model-providers/cohere/embeddings-multimodal",
                "weaviate/model-providers/cohere/generative",
                "weaviate/model-providers/cohere/reranker",
              ],
            },
            {
              type: "category",
              label: "Contextual AI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/contextualai/index",
              },
              items: [
                "weaviate/model-providers/contextualai/generative",
                "weaviate/model-providers/contextualai/reranker",
              ],
            },
            {
              type: "category",
              label: "Databricks",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/databricks/index",
              },
              items: [
                "weaviate/model-providers/databricks/embeddings",
                "weaviate/model-providers/databricks/generative",
              ],
            },
            {
              type: "category",
              label: "DeepSeek",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/deepseek/index",
              },
              items: ["weaviate/model-providers/deepseek/generative"],
            },
            {
              type: "category",
              label: "DigitalOcean",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/digitalocean/index",
              },
              items: [
                "weaviate/model-providers/digitalocean/embeddings",
                "weaviate/model-providers/digitalocean/generative",
              ],
            },
            {
              type: "category",
              label: "FriendliAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/friendliai/index",
              },
              items: ["weaviate/model-providers/friendliai/generative"],
            },
            {
              type: "category",
              label: "Google",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/google/index",
              },
              items: [
                "weaviate/model-providers/google/embeddings",
                "weaviate/model-providers/google/embeddings-multimodal",
                "weaviate/model-providers/google/generative",
              ],
            },
            {
              type: "category",
              label: "Hugging Face",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/huggingface/index",
              },
              items: ["weaviate/model-providers/huggingface/embeddings"],
            },
            {
              type: "category",
              label: "JinaAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/jinaai/index",
              },
              items: [
                "weaviate/model-providers/jinaai/embeddings",
                "weaviate/model-providers/jinaai/embeddings-colbert",
                "weaviate/model-providers/jinaai/embeddings-multimodal",
                "weaviate/model-providers/jinaai/reranker",
              ],
            },
            {
              type: "category",
              label: "Meta",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/meta/index",
              },
              items: ["weaviate/model-providers/meta/generative"],
            },
            {
              type: "category",
              label: "Mistral",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/mistral/index",
              },
              items: [
                "weaviate/model-providers/mistral/embeddings",
                "weaviate/model-providers/mistral/generative",
              ],
            },
            {
              type: "category",
              label: "Morph",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/morph/index",
              },
              items: ["weaviate/model-providers/morph/embeddings"],
            },
            {
              type: "category",
              label: "NVIDIA",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/nvidia/index",
              },
              items: [
                "weaviate/model-providers/nvidia/embeddings",
                "weaviate/model-providers/nvidia/embeddings-multimodal",
                "weaviate/model-providers/nvidia/generative",
                "weaviate/model-providers/nvidia/reranker",
              ],
            },
            {
              type: "category",
              label: "OpenAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/openai/index",
              },
              items: [
                "weaviate/model-providers/openai/embeddings",
                "weaviate/model-providers/openai/generative",
                "weaviate/model-providers/openai/reranker",
              ],
            },
            {
              type: "category",
              label: "OpenAI Azure",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/openai-azure/index",
              },
              items: [
                "weaviate/model-providers/openai-azure/embeddings",
                "weaviate/model-providers/openai-azure/generative",
              ],
            },
            {
              type: "category",
              label: "TwelveLabs",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/twelvelabs/index",
              },
              items: [
                "weaviate/model-providers/twelvelabs/embeddings-multimodal",
              ],
            },
            {
              type: "category",
              label: "TypeSafe AI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/typesafeai/index",
              },
              items: [
                "weaviate/model-providers/typesafeai/reranker",
              ],
            },
            {
              type: "category",
              label: "VoyageAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/voyageai/index",
              },
              items: [
                "weaviate/model-providers/voyageai/embeddings",
                "weaviate/model-providers/voyageai/embeddings-multimodal",
                "weaviate/model-providers/voyageai/reranker",
              ],
            },
            {
              type: "category",
              label: "xAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/xai/index",
              },
              items: ["weaviate/model-providers/xai/generative"],
            },
          ],
        },
        {
          type: "category",
          label: "Locally hosted models",
          collapsed: true,
          collapsible: true,
          className: "sidebar-item",
          items: [
            {
              type: "category",
              label: "GPT4All",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/gpt4all/index",
              },
              items: ["weaviate/model-providers/gpt4all/embeddings"],
            },
            {
              type: "category",
              label: "Hugging Face",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/transformers/index",
              },
              items: [
                "weaviate/model-providers/transformers/embeddings",
                "weaviate/model-providers/transformers/embeddings-custom-image",
                "weaviate/model-providers/transformers/embeddings-multimodal",
                "weaviate/model-providers/transformers/embeddings-multimodal-custom-image",
                "weaviate/model-providers/transformers/reranker",
              ],
            },
            {
              type: "category",
              label: "KubeAI",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/kubeai/index",
              },
              items: [
                "weaviate/model-providers/kubeai/embeddings",
                "weaviate/model-providers/kubeai/generative",
              ],
            },
            {
              type: "category",
              label: "Meta ImageBind",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/imagebind/index",
              },
              items: [
                "weaviate/model-providers/imagebind/embeddings-multimodal",
              ],
            },
            {
              type: "category",
              label: "Model2Vec",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/model2vec/index",
              },
              items: ["weaviate/model-providers/model2vec/embeddings"],
            },
            {
              type: "category",
              label: "Ollama",
              className: "sidebar-item",
              link: {
                type: "doc",
                id: "weaviate/model-providers/ollama/index",
              },
              items: [
                "weaviate/model-providers/ollama/embeddings",
                "weaviate/model-providers/ollama/generative",
              ],
            },
          ],
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "link",
      label: "AI models: A deep dive",
      href: "https://academy.weaviate.io/courses/wa150-py",
      customProps: {
        academyOnly: true,
      },
    },
    {
      type: "link",
      label: "Embedding model selection",
      href: "https://academy.weaviate.io/courses/wa260-py",
      customProps: {
        academyOnly: true,
      },
    },
  ],
  conceptsSidebar: [
    {
      type: "autogenerated",
      dirName: "weaviate/concepts",
    },
  ],
  guidesSidebar: [
    {
      type: "doc",
      id: "weaviate/guides",
      label: "Overview",
    },
    {
      type: "category",
      label: "How-to: Configure Weaviate",
      link: {
        type: "doc",
        id: "weaviate/configuration/index",
      },
      items: [
        "weaviate/configuration/authz-authn",
        {
          type: "category",
          label: "Compression",
          link: {
            type: "doc",
            id: "weaviate/configuration/compression/index",
          },
          items: [
            "weaviate/configuration/compression/rq-compression",
            "weaviate/configuration/compression/pq-compression",
            "weaviate/configuration/compression/bq-compression",
            "weaviate/configuration/compression/sq-compression",
            "weaviate/configuration/compression/uncompressed",
            "weaviate/configuration/compression/multi-vectors",
          ],
        },
        "weaviate/configuration/modules",
        {
          type: "doc",
          id: "weaviate/configuration/namespaces",
          customProps: { enterpriseOnly: true },
        },
        {
          type: "doc",
          id: "weaviate/configuration/mcp-server",
          label: "MCP Server",
        },
        {
          type: "html",
          value: "<hr class='sidebar-divider' />",
        },
        {
          type: "link",
          label: "Database configuration",
          href: "/deploy/configuration/env-vars",
          customProps: { openInNewTab: true },
        },
        {
          type: "link",
          label: "Monitoring and logging",
          href: "/deploy/configuration/monitoring",
          customProps: { openInNewTab: true },
        },
        {
          type: "link",
          label: "Replication and scaling",
          href: "/deploy/configuration/replication",
          customProps: { openInNewTab: true },
        },
        {
          type: "link",
          label: "Storage and backups",
          href: "/deploy/configuration/backups",
          customProps: { openInNewTab: true },
        },
        // {
        //   type: "link",
        //   label: "Architectural decisions guide",
        //   href: "https://academy.weaviate.io/courses/wa210-py",
        //   customProps: {
        //     academyOnly: true,
        //   },
        // },
      ],
    },
    {
      type: "category",
      label: "How-to: Manage collections",
      link: {
        type: "doc",
        id: "weaviate/manage-collections/index",
      },
      items: [
        "weaviate/manage-collections/collection-operations",
        "weaviate/manage-collections/vector-config",
        "weaviate/manage-collections/generative-reranker-models",
        "weaviate/manage-collections/inverted-index",
        {
          type: "category",
          label: "Multi-tenancy",
          link: {
            type: "doc",
            id: "weaviate/manage-collections/multi-tenancy",
          },
          items: ["weaviate/manage-collections/tenant-states"],
        },
        "weaviate/manage-collections/collection-aliases",
        "weaviate/manage-collections/time-to-live",
        "weaviate/manage-collections/multi-node-setup",
        "weaviate/manage-collections/migrate",
        "weaviate/manage-collections/cross-references",
      ],
    },
    {
      type: "category",
      label: "How-to: Manage objects",
      link: {
        type: "doc",
        id: "weaviate/manage-objects/index",
      },
      items: [
        "weaviate/manage-objects/create",
        "weaviate/manage-objects/import",
        "weaviate/manage-objects/read",
        "weaviate/manage-objects/read-all-objects",
        "weaviate/manage-objects/update",
        "weaviate/manage-objects/delete",
        {
          type: "link",
          label: "Data ingestion: In depth",
          href: "https://academy.weaviate.io/courses/wa230-py",
          customProps: {
            academyOnly: true,
          },
        },
      ],
    },
    {
      type: "category",
      label: "How-to: Query & Search",
      link: {
        type: "doc",
        id: "weaviate/search/index",
      },
      items: [
        "weaviate/search/basics",
        {
          type: "doc",
          id: "weaviate/search/query-agent",
          customProps: {
            cloudOnly: true,
          },
        },
        "weaviate/search/similarity",
        "weaviate/search/bm25",
        "weaviate/search/hybrid",
        "weaviate/search/image",
        "weaviate/search/near-media",
        "weaviate/search/multi-vector",
        "weaviate/search/generative",
        "weaviate/search/rerank",
        "weaviate/search/boost",
        "weaviate/search/aggregate",
        "weaviate/search/filters",
        "weaviate/search/query-profile",
        {
          type: "link",
          label: "Search strategies: In depth",
          href: "https://academy.weaviate.io/courses/wa220-py",
          customProps: {
            academyOnly: true,
          },
        },
      ],
    },
    {
      type: "category",
      label: "Tutorials",
      link: {
        type: "doc",
        id: "weaviate/tutorials/index",
      },
      items: [
        {
          type: "link",
          label: "Hands-on Weaviate with Python",
          href: "https://academy.weaviate.io/courses/wa101t-py",
          customProps: {
            academyOnly: true,
          },
        },
        {
          type: "link",
          label: "Your first AI app",
          href: "https://academy.weaviate.io/courses/wa180-py",
          customProps: {
            academyOnly: true,
          },
        },
        "weaviate/tutorials/quick-tour-of-weaviate",
        "weaviate/tutorials/vectorizer-migration",
        "weaviate/tutorials/import",
        "weaviate/tutorials/multi-vector-embeddings",
        "weaviate/tutorials/vector-indexing-deep-dive",
        "weaviate/tutorials/tokenization",
        "weaviate/tutorials/rbac",
        "weaviate/tutorials/tls-ssl",
        "weaviate/tutorials/collection-aliases",
        "weaviate/tutorials/cross-references",
        "weaviate/tutorials/spark-connector",
        //"weaviate/tutorials/vector-provision-options",
        //"weaviate/tutorials/wikipedia",
        //"weaviate/tutorials/modules",
      ],
    },
  ],
  referenceSidebar: [
    {
      type: "category",
      label: "Configuration",
      className: "sidebar-main-category",
      collapsible: false,
      link: {
        type: "doc",
        id: "weaviate/config-refs/index",
      },
      items: [
        {
          type: "category",
          label: "Collection definition",
          className: "sidebar-item",
          collapsed: false,
          link: {
            type: "doc",
            id: "weaviate/config-refs/collections",
          },
          items: [
            {
              type: "doc",
              id: "weaviate/config-refs/indexing/vector-index",
              className: "sidebar-item",
            },
            {
              type: "doc",
              id: "weaviate/config-refs/indexing/inverted-index",
              className: "sidebar-item",
            },
          ],
        },
        {
          type: "doc",
          id: "weaviate/config-refs/datatypes",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "weaviate/config-refs/distances",
          className: "sidebar-item",
        },
        {
          type: "link",
          label: "Environment variables",
          href: "/deploy/configuration/env-vars",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Client libraries",
      collapsible: false,
      className: "sidebar-main-category",
      link: {
        type: "doc",
        id: "weaviate/client-libraries/index",
      },
      items: [
        {
          type: "category",
          label: "Python",
          className: "sidebar-item",
          link: {
            type: "doc",
            id: "weaviate/client-libraries/python/index",
          },
          items: [
            "weaviate/client-libraries/python/async",
            "weaviate/client-libraries/python/web-client",
            "weaviate/client-libraries/python/notes-best-practices",
            {
              type: "link",
              label: "Reference manual",
              href: "https://weaviate-python-client.readthedocs.io/en/stable/index.html",
            },
          ],
        },
        {
          type: "category",
          label: "JavaScript/TypeScript",
          className: "sidebar-item",
          link: {
            type: "doc",
            id: "weaviate/client-libraries/typescript/index",
          },
          items: [
            "weaviate/client-libraries/typescript/web-client",
            "weaviate/client-libraries/typescript/notes-best-practices",
            {
              type: "link",
              label: "Reference manual",
              href: "https://weaviate.github.io/typescript-client/index.html",
            },
          ],
        },
        {
          type: "doc",
          id: "weaviate/client-libraries/java/index",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "weaviate/client-libraries/csharp",
          className: "sidebar-item",
        },
        {
          type: "category",
          label: "Go",
          className: "sidebar-item",
          link: {
            type: "doc",
            id: "weaviate/client-libraries/go/index",
          },
          items: ["weaviate/client-libraries/go/go-v5"],
        },
        {
          type: "doc",
          id: "weaviate/client-libraries/community",
          className: "sidebar-item",
        },
      ],
    },
    // API section with divider
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "APIs",
      className: "sidebar-main-category",
      link: {
        type: "doc",
        id: "weaviate/api/index",
      },
      collapsible: false,
      items: [
        {
          type: "link",
          href: "/weaviate/api/rest",
          label: "RESTful API",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "weaviate/api/grpc",
          label: "gRPC",
          className: "sidebar-item",
        },
        {
          type: "category",
          label: "GraphQL (deprecated)",
          className: "sidebar-item",
          link: {
            type: "doc",
            id: "weaviate/api/graphql/index",
          },
          items: [
            "weaviate/api/graphql/migration",
            "weaviate/api/graphql/get",
            "weaviate/api/graphql/aggregate",
            "weaviate/api/graphql/search-operators",
            "weaviate/api/graphql/filters",
            "weaviate/api/graphql/additional-operators",
            "weaviate/api/graphql/additional-properties",
            "weaviate/api/graphql/explore",
          ],
        },
      ],
    },
  ],
  othersSidebar: [
    {
      type: "category",
      label: "Releases",
      link: {
        type: "doc",
        id: "weaviate/release-notes/index",
      },
      items: ["weaviate/release-notes/known-issues"],
    },
    {
      type: "category",
      label: "Benchmarks",
      link: {
        type: "doc",
        id: "weaviate/benchmarks/index",
      },
      items: ["weaviate/benchmarks/ann"],
    },
    {
      type: "category",
      label: "Modules",
      link: {
        type: "doc",
        id: "weaviate/modules/index",
      },
      items: [
        "weaviate/modules/text2vec-contextionary",
        "weaviate/modules/ref2vec-centroid",
        "weaviate/modules/qna-transformers",
        "weaviate/modules/qna-openai",
        "weaviate/modules/ner-transformers",
        "weaviate/modules/spellcheck",
        "weaviate/modules/sum-transformers",
        "weaviate/modules/custom-modules",
        "weaviate/modules/usage-modules",
      ],
    },
    "weaviate/more-resources/faq",
    "weaviate/more-resources/glossary",
    "weaviate/more-resources/example-datasets",
    // Only the landing. Recipe pages are generated from weaviate/recipes and
    // set `displayed_sidebar: othersSidebar` to keep this sidebar visible.
    {
      type: "doc",
      id: "weaviate/recipes",
      label: "Recipes",
    },
  ],
  deploySidebar: [
    {
      type: "category",
      label: "Installation",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      link: {
        type: "doc",
        id: "deploy/index",
      },
      items: [
        {
          type: "doc",
          id: "deploy/installation-guides/weaviate-cloud",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/installation-guides/docker-installation",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/installation-guides/k8s-installation",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/installation-guides/embedded",
          className: "sidebar-item",
        },
        {
          type: "html",
          value: "<hr class='sidebar-divider' />",
        },
      ],
    },
    {
      type: "category",
      label: "AWS",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/installation-guides/aws-marketplace",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/installation-guides/eks",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "GCP",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/installation-guides/gcp-marketplace",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "DigitalOcean",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/installation-guides/digitalocean",
          className: "sidebar-item",
        },
      ],
    },
  ],
  deployConfigSidebar: [
    {
      type: "doc",
      id: "deploy/configuration/index",
      className: "sidebar-item",
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Authorization and authentication",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/configuration/authentication",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/authorization",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/oidc",
          className: "sidebar-item",
        },
        {
          type: "category",
          label: "RBAC",
          className: "sidebar-item",
          link: {
            type: "doc",
            id: "weaviate/configuration/rbac/index",
          },
          collapsible: true,
          items: [
            {
              type: "doc",
              id: "deploy/configuration/configuring-rbac",
              className: "sidebar-item",
            },
            {
              type: "doc",
              id: "weaviate/configuration/rbac/manage-roles",
              className: "sidebar-item",
            },
            {
              type: "doc",
              id: "weaviate/configuration/rbac/manage-users",
              className: "sidebar-item",
            },
            {
              type: "doc",
              id: "weaviate/configuration/rbac/manage-groups",
              className: "sidebar-item",
            },
          ],
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Database configuration",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/configuration/env-vars/index",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/env-vars/runtime-config",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Monitoring and logging",
      className: "sidebar-main-category",
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "deploy/configuration/monitoring",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/logging",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/status",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/telemetry",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Replication and scaling",
      className: "sidebar-main-category",
      collapsible: true,
      items: [
        {
          type: "doc",
          id: "deploy/configuration/replication",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/async-rep",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/replica-movement",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/self-recovery",
          className: "sidebar-item",
          customProps: { enterpriseOnly: true },
        },
        {
          type: "doc",
          id: "deploy/configuration/raft-recovery",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/horizontal-scaling",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Storage and backups",
      className: "sidebar-main-category",
      collapsible: true,
      items: [
        {
          type: "doc",
          id: "deploy/configuration/backups",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/export",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/persistence",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/configuration/tenant-offloading",
          className: "sidebar-item",
        },
      ],
    },
  ],
  deployProductionSidebar: [
    "deploy/production/index",
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Licensing",
      className: "sidebar-main-category",
      collapsible: false,
      items: [
        {
          type: "doc",
          id: "deploy/enterprise",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Kubernetes",
      link: {
        type: "doc",
        id: "deploy/production/kubernetes/index",
      },
      className: "sidebar-main-category",
      collapsible: false,
      items: [
        {
          type: "doc",
          id: "deploy/production/kubernetes/get-to-production",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/production/kubernetes/production-readiness",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "AWS",
      link: {
        type: "doc",
        id: "deploy/production/aws/index",
      },
      className: "sidebar-main-category",
      collapsible: false,
      items: [
        {
          type: "doc",
          id: "deploy/production/aws/hardening-eks",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "deploy/production/aws/network-security",
          className: "sidebar-item",
        },
      ],
    },
  ],
  deployFaqsSidebar: [
    {
      type: "autogenerated",
      dirName: "deploy/faqs",
    },
  ],
  deployMigrationSidebar: [
    {
      type: "autogenerated",
      dirName: "deploy/migration",
    },
  ],
  agentsSidebar: [
    "query-agent/index",
    "query-agent/installation",
    "query-agent/quickstart",
    "query-agent/changelog",
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Modes",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      link: {
        type: "doc",
        id: "query-agent/guides/index",
      },
      customProps: {
        cloudOnly: false,
      },
      items: [
        {
          type: "doc",
          id: "query-agent/guides/ask_mode",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/guides/search_mode",
          className: "sidebar-item",
        },
        // {
        //   type: "doc",
        //   id: "query-agent/guides/research_mode",
        //   className: "sidebar-item",
        // },
        {
          type: "doc",
          id: "query-agent/guides/suggest_queries",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Configuration",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      link: {
        type: "doc",
        id: "query-agent/reference/index",
      },
      customProps: {
        cloudOnly: false,
      },
      items: [
        {
          type: "doc",
          id: "query-agent/reference/instantiation",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/system_prompt",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/multi_turn_conversations",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/additional_filters",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/advanced_collections",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/structured_outputs",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/reference/image_generation",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Clients",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      link: {
        type: "doc",
        id: "query-agent/clients/index",
      },
      customProps: {
        cloudOnly: false,
      },
      items: [
        {
          type: "doc",
          id: "query-agent/clients/python",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/clients/typescript",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/clients/mcp",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Tutorials and guides",
      className: "sidebar-item",
      collapsed: true,
      link: {
        type: "doc",
        id: "query-agent/recipes/index",
      },
      customProps: {
        cloudOnly: false,
      },
      items: [
        {
          type: "doc",
          id: "query-agent/recipes/query-agent-get-started",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/recipes/query-agent-ecommerce-assistant",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/recipes/query-agent-streamlit-chat",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/recipes/query-agent-vs-diy",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "query-agent/recipes/query-agent-as-a-tool",
          className: "sidebar-item",
        },
      ],
    },
    // {
    //   type: "html",
    //   value: "<hr class='sidebar-divider' />",
    // },
    {
      type: "doc",
      id: "query-agent/reference/troubleshooting",
      className: "sidebar-item",
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
  ],
  contributorSidebar: [
    {
      type: "category",
      label: "Contributor guide",
      link: {
        type: "doc",
        id: "contributor-guide/index",
      },
      collapsed: false,
      items: [
        "contributor-guide/getting-started/suggesting-enhancements",
        "contributor-guide/getting-started/reporting-bugs",
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Weaviate Database",
      link: {
        type: "doc",
        id: "contributor-guide/weaviate-core/index",
      },
      items: [
        "contributor-guide/weaviate-core/structure",
        "contributor-guide/weaviate-core/cicd",
        "contributor-guide/weaviate-core/tests",
        "contributor-guide/weaviate-core/setup",
        "contributor-guide/weaviate-core/parsing-cross-refs",
        "contributor-guide/weaviate-core/support-new-runtime-configs",
      ],
    },
    {
      type: "category",
      label: "Weaviate Docs",
      link: {
        type: "doc",
        id: "contributor-guide/weaviate-docs/index",
      },
      items: [
        "contributor-guide/weaviate-docs/development",
        "contributor-guide/weaviate-docs/style-guide",
        "contributor-guide/weaviate-docs/llms",
      ],
    },
    {
      type: "doc",
      id: "contributor-guide/weaviate-clients/index",
      label: "Weaviate Clients",
    },
    {
      type: "category",
      label: "Weaviate Modules",
      link: {
        type: "doc",
        id: "contributor-guide/weaviate-modules/index",
      },
      items: [
        "contributor-guide/weaviate-modules/architecture",
        "contributor-guide/weaviate-modules/how-to-build-a-new-module",
      ],
    },
  ],
  cloudSidebar: [
    {
      type: "doc",
      id: "cloud/index",
      label: "Overview",
    },
    {
      type: "link",
      label: "Quickstart",
      href: "https://docs.weaviate.io/weaviate/quickstart",
    },
    {
      type: "doc",
      id: "cloud/console-overview",
      label: "Console overview",
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Manage databases",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "cloud/manage-clusters/connect",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/create",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/status",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/cli",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/authentication",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/authorization",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-clusters/default-settings",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Manage collections",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "cloud/tools/collections-tool",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/manage-collections/enable-compression",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "category",
      label: "Agents and tools",
      className: "sidebar-main-category",
      collapsible: false,
      collapsed: false,
      items: [
        {
          type: "doc",
          id: "cloud/tools/query-agent",
          className: "sidebar-item",
        },
        {
          type: "doc",
          id: "cloud/tools/explorer-tool",
          className: "sidebar-item",
        },
        {
          type: "link",
          href: "https://docs.weaviate.io/weaviate/configuration/mcp-server#weaviate-cloud",
          label: "MCP server",
          className: "sidebar-item",
        },
      ],
    },
    {
      type: "html",
      value: "<hr class='sidebar-divider' />",
    },
    {
      type: "doc",
      id: "cloud/faq",
      label: "FAQ",
    },
  ],
  cloudWeaviateEmbeddings: [
    "cloud/embeddings/index",
    {
      type: "link",
      label: "Quickstart",
      href: "https://docs.weaviate.io/weaviate/quickstart",
    },
    "cloud/embeddings/models",
    "cloud/embeddings/administration",
  ],
  cloudAccountManagementSidebar: [
    "cloud/platform/billing",
    "cloud/platform/version",
    "cloud/platform/create-account",
    "cloud/platform/users-and-organizations",
    {
      type: "category",
      label: "Security",
      className: "sidebar-main-category",
      collapsible: false,
      items: [
        "cloud/platform/multi-factor-auth",
        "cloud/platform/single-sign-on",
      ],
    },
  ],
  engramSidebar: [
    { type: "doc", id: "engram/index", label: "Introduction" },
    "engram/quickstart",
    "engram/install-integrate",
    {
      type: "category",
      label: "Concepts",
      link: { type: "doc", id: "engram/concepts/index" },
      collapsed: true,
      items: [
        "engram/concepts/memories",
        "engram/concepts/topics",
        "engram/concepts/scopes",
        "engram/concepts/input-data-types",
        "engram/concepts/pipelines",
        "engram/concepts/search",
        "engram/concepts/groups",
      ],
    },
    { type: "html", value: "<hr class='sidebar-divider' />" },
    {
      type: "category",
      label: "Guides",
      className: "sidebar-main-category",
      collapsible: false,
      link: { type: "doc", id: "engram/guides/index" },
      items: [
        "engram/guides/store-memories",
        "engram/guides/search-memories",
        "engram/guides/manage-memories",
        "engram/guides/check-run-status",
      ],
    },
    {
      type: "category",
      label: "Tutorials",
      className: "sidebar-main-category",
      collapsible: false,
      link: { type: "doc", id: "engram/tutorials/index" },
      items: [
        "engram/tutorials/memory-chat-app",
        "engram/tutorials/context-window-management",
        "engram/tutorials/personalized-rag-multi-tenant",
      ],
    },
    { type: "html", value: "<hr class='sidebar-divider' />" },
    {
      type: "link",
      label: "REST API reference",
      href: "/engram/api/rest",
    },
    "engram/console",
  ],
  supportSidebar: [
    {
      type: "doc",
      id: "support/index",
      label: "Overview",
    },
  ],
  // /improve-your-cluster and /errors share one sidebar: the checklist is the
  // page every error entry points to, so it sits above the messages.
  errorsSidebar: [
    {
      type: "doc",
      id: "improve-your-cluster",
      label: "Improve your cluster",
    },
    {
      type: "category",
      label: "Errors",
      link: {
        type: "doc",
        id: "errors/index",
      },
      items: [
        "errors/cluster-resources",
        "errors/collection-configuration",
        "errors/model-integrations",
        "errors/node-health",
      ],
    },
  ],
};

module.exports = sidebars;

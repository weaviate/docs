// src/components/RecipesCards/index.jsx
//
// Recipes landing cards. Reads src/data/recipes.json at build time. The
// recipes sync (weaviate/recipes .docs/scripts/sync_docs.py) writes that file
// with one entry per recipe that has a docs page.
import React from "react";
import Heading from "@theme/Heading";
import CardsSection from "@site/src/components/CardsSection";
import recipes from "@site/src/data/recipes.json";
import styles from "./styles.module.css";

// Task groups in landing order. Keys match `group` in recipes.json.
const GROUPS = [
  ["search", "Search"],
  ["rag", "RAG and generative"],
  ["agents", "Agents"],
  ["ingest", "Ingest and integrate"],
  ["operate", "Operate"],
  ["evaluate", "Evaluate"],
];

// Hand-written recipe pages that the sync does not own (their notebooks were
// removed from weaviate/recipes). Listed after the generated entries.
// Titles and order follow the pages and sidebars.js.
const HAND_WRITTEN = [
  {
    section: "query-agent",
    group: "agents",
    title: "Build a Query Agent e-commerce assistant",
    description:
      "Wrap the Query Agent in a reusable customer-facing assistant for an e-commerce catalog.",
    link: "/query-agent/recipes/query-agent-ecommerce-assistant",
    tags: ["Query Agent", "E-Commerce"],
  },
  {
    section: "query-agent",
    group: "agents",
    title: "Build a streaming chat UI with Streamlit",
    description:
      "Build a Streamlit chat UI on top of the Query Agent with token-by-token streaming and multi-turn history.",
    link: "/query-agent/recipes/query-agent-streamlit-chat",
    tags: ["Query Agent", "Streamlit", "Streaming", "UI"],
  },
  {
    section: "query-agent",
    group: "agents",
    title: "Query Agent vs. doing it yourself",
    description:
      "Compare the Weaviate Query Agent against a hand-rolled retrieval and generation pipeline.",
    link: "/query-agent/recipes/query-agent-vs-diy",
    tags: ["Query Agent", "Comparison"],
  },
  {
    section: "query-agent",
    group: "agents",
    title: "Using the Query Agent as a tool",
    description:
      "Expose the Weaviate Query Agent as a callable tool inside your own agent framework.",
    link: "/query-agent/recipes/query-agent-as-a-tool",
    tags: ["Query Agent", "Integration", "Function Calling"],
  },
];

function toCard(recipe) {
  return {
    title: recipe.title,
    description: recipe.description || "",
    link: `/${recipe.section}/recipes/${recipe.slug}`,
    tags: recipe.tags || [],
  };
}

export default function RecipesCards({ section = "weaviate" }) {
  const entries = [
    ...recipes
      .filter((r) => r.section === section)
      .map((r) => ({ group: r.group, card: toCard(r) })),
    ...HAND_WRITTEN.filter((r) => r.section === section).map((r) => ({
      group: r.group,
      card: { title: r.title, description: r.description, link: r.link, tags: r.tags },
    })),
  ];

  if (entries.length === 0) {
    return (
      <p>
        No recipes are listed here yet. Browse the{" "}
        <a href="https://github.com/weaviate/recipes">weaviate/recipes</a>{" "}
        repository for all notebooks.
      </p>
    );
  }

  const known = new Set(GROUPS.map(([key]) => key));
  const groups = [...GROUPS, ["other", "Other"]]
    .map(([key, label]) => ({
      key,
      label,
      cards: entries
        .filter((e) => (known.has(e.group) ? e.group : "other") === key)
        .map((e) => e.card),
    }))
    .filter((g) => g.cards.length > 0);

  // One group needs no heading (for example the Query Agent landing).
  if (groups.length === 1) {
    return (
      <div className={styles.group}>
        <CardsSection items={groups[0].cards} recipeCards={true} />
      </div>
    );
  }

  return (
    <div>
      {groups.map((g) => (
        <section key={g.key} className={styles.group}>
          <Heading as="h2" id={`recipes-${g.key}`}>
            {g.label}
          </Heading>
          <CardsSection items={g.cards} recipeCards={true} />
        </section>
      ))}
    </div>
  );
}

// src/components/RecipesCards/index.jsx
//
// Recipes landing cards. Reads src/data/recipes.json at build time. The
// recipes sync (weaviate/recipes .docs/scripts/sync_docs.py) writes that file
// with one entry per recipe that has a docs page.
import React, { useMemo, useState } from "react";
import CardsSection from "@site/src/components/CardsSection";
import recipes from "@site/src/data/recipes.json";
import styles from "./styles.module.css";

// Hand-written recipe pages that the sync does not own (their notebooks were
// removed from weaviate/recipes). Listed after the generated entries.
// Titles and order follow the pages and sidebars.js.
const HAND_WRITTEN = [
  {
    section: "query-agent",
    title: "Build a Query Agent e-commerce assistant",
    description:
      "Wrap the Query Agent in a reusable customer-facing assistant for an e-commerce catalog.",
    link: "/query-agent/recipes/query-agent-ecommerce-assistant",
    tags: ["Query Agent", "E-Commerce"],
  },
  {
    section: "query-agent",
    title: "Build a streaming chat UI with Streamlit",
    description:
      "Build a Streamlit chat UI on top of the Query Agent with token-by-token streaming and multi-turn history.",
    link: "/query-agent/recipes/query-agent-streamlit-chat",
    tags: ["Query Agent", "Streamlit", "Streaming", "UI"],
  },
  {
    section: "query-agent",
    title: "Query Agent vs. doing it yourself",
    description:
      "Compare the Weaviate Query Agent against a hand-rolled retrieval and generation pipeline.",
    link: "/query-agent/recipes/query-agent-vs-diy",
    tags: ["Query Agent", "Comparison"],
  },
  {
    section: "query-agent",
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

// Cards for one landing: generated entries in recipes.json order, then hand-written ones.
export function cardsFor(section) {
  return [
    ...recipes.filter((r) => r.section === section).map(toCard),
    ...HAND_WRITTEN.filter((r) => r.section === section).map((r) => ({
      title: r.title,
      description: r.description,
      link: r.link,
      tags: r.tags,
    })),
  ];
}

// Tags worth a filter button: used by two or more cards but not by every card,
// which would filter nothing. Sorted alphabetically.
export function filterTags(cards) {
  const counts = new Map();
  for (const card of cards) {
    for (const tag of new Set(card.tags)) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts]
    .filter(([, n]) => n >= 2 && n < cards.length)
    .map(([tag]) => tag)
    .sort((a, b) => a.localeCompare(b));
}

// A card passes if it has any selected tag (none selected passes all) and
// every search term appears in its title, description or tags.
export function filterCards(cards, query, selectedTags) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return cards.filter((card) => {
    if (selectedTags.size > 0 && !card.tags.some((t) => selectedTags.has(t))) {
      return false;
    }
    const text = [card.title, card.description, ...card.tags]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export default function RecipesCards({ section = "weaviate" }) {
  const cards = useMemo(() => cardsFor(section), [section]);
  const tags = useMemo(() => filterTags(cards), [cards]);
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState(() => new Set());

  const visible = useMemo(
    () => filterCards(cards, query, selectedTags),
    [cards, query, selectedTags]
  );

  if (cards.length === 0) {
    return (
      <p>
        No recipes are listed here yet. Browse the{" "}
        <a href="https://github.com/weaviate/recipes">weaviate/recipes</a>{" "}
        repository for all notebooks.
      </p>
    );
  }

  const toggleTag = (tag) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedTags(new Set());
  };

  // data-copy-exclude keeps the filter controls out of the Markdown export
  // and the "Copy page" output.
  return (
    <div className={styles.recipes}>
      <input
        data-copy-exclude=""
        type="search"
        className={styles.search}
        placeholder="Search recipes"
        aria-label="Search recipes"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {tags.length > 0 && (
        <div
          data-copy-exclude=""
          className={styles.tagContainer}
          role="group"
          aria-label="Filter by tag"
        >
          {tags.map((tag) => {
            const selected = selectedTags.has(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`${styles.tagButton} ${
                  selected ? styles.tagSelected : ""
                }`}
                aria-pressed={selected}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}
      <p data-copy-exclude="" className={styles.count} aria-live="polite">
        Showing {visible.length} of {cards.length} recipes
      </p>
      {visible.length > 0 ? (
        <CardsSection items={visible} recipeCards={true} />
      ) : (
        <div className={styles.empty}>
          <p>No recipes match these filters.</p>
          <button
            type="button"
            className={styles.tagButton}
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

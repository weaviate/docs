// src/components/RecipeHeader/index.jsx
//
// Page shell for recipe pages generated from weaviate/recipes. The sync
// (weaviate/recipes .docs/scripts/sync_docs.py) writes each page with
// <RecipeHeader slug="..." section="..." /> and keeps src/data/recipes.json
// up to date. Change the look here, never in the generated pages.
import React from "react";
import Head from "@docusaurus/Head";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import recipes from "@site/src/data/recipes.json";
import styles from "./styles.module.css";

// A tested field the run could not determine is the string "unknown".
// Leave it out of the sentence, like a missing one.
function known(value) {
  return typeof value === "string" && value !== "" && value !== "unknown" ? value : null;
}

// A calendar date as the sync writes it, YYYY-MM-DD. Anything else is ignored.
function isoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
    ? value
    : null;
}

function testedDate(date) {
  return date ? (
    <>
      {" "}
      on <time dateTime={date}>{date}</time>
    </>
  ) : null;
}

// Only recipes that run in CI get a tested value, from a later sync.
function testedState(recipe) {
  if (recipe.verify !== "ci") return null;
  const tested = recipe.tested;
  if (!tested) return null;
  const weaviate = known(tested.weaviate);
  const client = known(tested.client);
  const date = known(tested.date);

  const parts = [];
  if (weaviate) parts.push(`Weaviate ${weaviate}`);
  if (client) parts.push(`the Python client ${client}`);
  return {
    kind: "ci",
    text: (
      <>
        Tested in CI{parts.length ? ` with ${parts.join(" and ")}` : ""}
        {testedDate(date)}
      </>
    ),
  };
}

// Every recipe without a tested banner shows when its page last changed, once
// the sync writes an `updated` date.
function dateState(recipe) {
  const tested = testedState(recipe);
  if (tested) return tested;
  const updated = isoDate(recipe.updated);
  if (!updated) return null;
  return {
    kind: "updated",
    text: (
      <>
        Last updated <time dateTime={updated}>{updated}</time>
      </>
    ),
  };
}

// schema.org TechArticle for search engines and AI crawlers. `<` is escaped
// so no string in the data can close the script tag.
function RecipeJsonLd({ recipe, date }) {
  const { siteConfig } = useDocusaurusContext();
  const { metadata } = useDoc();
  const data = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: recipe.title || metadata.title,
    description: recipe.description || metadata.description,
    url: `${siteConfig.url}${metadata.permalink}`,
    ...(date && { dateModified: date }),
    ...(recipe.github_url && { isBasedOn: recipe.github_url }),
  };
  return (
    <Head>
      <script type="application/ld+json">
        {JSON.stringify(data).replace(/</g, "\\u003c")}
      </script>
    </Head>
  );
}

export default function RecipeHeader({ slug, section = "weaviate" }) {
  const recipe = recipes.find((r) => r.slug === slug && r.section === section);

  if (!recipe) {
    // A page without catalogue data means the sync output is inconsistent.
    // Fail the production build. In development, show why on the page.
    const message = `RecipeHeader: no entry for slug "${slug}" in section "${section}" in src/data/recipes.json.`;
    if (process.env.NODE_ENV === "production") throw new Error(message);
    return (
      <div className="alert alert--warning margin-bottom--md" role="status">
        RecipeHeader: no entry for slug <code>{String(slug)}</code> in section{" "}
        <code>{String(section)}</code> in <code>src/data/recipes.json</code>.
      </div>
    );
  }

  const state = dateState(recipe);
  // Recipes that need a local Docker Compose stack have `colab: false`.
  // A missing field means the recipe runs in Colab.
  const showColab = recipe.colab !== false && Boolean(recipe.colab_url);
  const githubClass = showColab
    ? "button button--secondary button--outline button--sm"
    : "button button--primary button--sm";

  const buttons = [
    showColab && (
      <a
        key="colab"
        className="button button--primary button--sm"
        href={recipe.colab_url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open in Colab (opens in new tab)"
      >
        Open in Colab
      </a>
    ),
    recipe.github_url && (
      <a
        key="github"
        className={githubClass}
        href={recipe.github_url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View on GitHub (opens in new tab)"
      >
        View on GitHub
      </a>
    ),
  ].filter(Boolean);

  return (
    <div className={styles.header}>
      {/* The page's own change date, never the CI run date, which moves weekly */}
      <RecipeJsonLd recipe={recipe} date={isoDate(recipe.updated)} />
      {(state || buttons.length > 0) && (
        <div
          className={[styles.banner, state && styles[state.kind]].filter(Boolean).join(" ")}
          data-verify-state={state?.kind}
        >
          {buttons.length > 0 && <div className={styles.buttons}>{buttons}</div>}
          {/* A div, not a p: the site rule `.docs-doc-page p` resets padding-left */}
          {state && <div className={styles.status}>{state.text}</div>}
        </div>
      )}
    </div>
  );
}

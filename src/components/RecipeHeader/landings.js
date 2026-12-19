// src/components/RecipeHeader/landings.js
//
// Where each generated recipe page lives and which landing lists it. The sync
// writes docs/<section>/recipes/<slug>.mdx, so the path follows from recipes.json.
import recipes from "@site/src/data/recipes.json";

export const LANDINGS = {
  weaviate: { to: "/weaviate/recipes", label: "Weaviate recipes" },
  "query-agent": { to: "/query-agent/recipes", label: "Query Agent tutorials and guides" },
};

const LANDING_BY_PATH = new Map(
  recipes.map((r) => [`/${r.section}/recipes/${r.slug}`, LANDINGS[r.section] || LANDINGS.weaviate])
);

// The landing for a generated recipe page, or null for any other path.
export function recipeLandingForPath(pathname) {
  if (typeof pathname !== "string") return null;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return LANDING_BY_PATH.get(path) || null;
}

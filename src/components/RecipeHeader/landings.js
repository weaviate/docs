// src/components/RecipeHeader/landings.js
//
// Where each generated recipe page lives and which landing lists it. The sync
// writes docs/<section>/recipes/<slug>.mdx, so the path follows from recipes.json.
import { isActiveSidebarItem } from "@docusaurus/plugin-content-docs/client";
import recipes from "@site/src/data/recipes.json";

export const LANDINGS = {
  weaviate: { to: "/weaviate/recipes", label: "Weaviate recipes" },
  "query-agent": { to: "/query-agent/recipes", label: "Query Agent tutorials and guides" },
};

// An entry with an unknown section gets no landing, so its page keeps the defaults.
const LANDING_BY_PATH = new Map(
  recipes
    .filter((r) => LANDINGS[r.section])
    .map((r) => [`/${r.section}/recipes/${r.slug}`, LANDINGS[r.section]])
);

// The landing for a generated recipe page, or null for any other path.
export function recipeLandingForPath(pathname) {
  if (typeof pathname !== "string") return null;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return LANDING_BY_PATH.get(path) || null;
}

// The landing for a generated recipe page that its sidebar does not list, or null.
// Such a page has no breadcrumb trail, so it shows a back button and the sidebar
// highlights the landing. A listed page keeps its breadcrumbs and sidebar item.
export function unlistedRecipeLanding(pathname, sidebarItems) {
  const landing = recipeLandingForPath(pathname);
  if (!landing) return null;
  const listed = (sidebarItems || []).some((item) => isActiveSidebarItem(item, pathname));
  return listed ? null : landing;
}

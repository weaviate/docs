/**
 * Turns src/data/recipes-redirects.json into Netlify redirect rules.
 *
 * Recipe pages that leave the docs redirect either to their notebook on
 * GitHub or, when a recipe is renamed, to its new page in the docs. An
 * off-site target is something @docusaurus/plugin-client-redirects cannot
 * produce, so this plugin appends all rules to `<outDir>/_redirects` after the
 * build. `netlify deploy --dir=build` reads that file, and Netlify applies its
 * rules before the ones in netlify.toml.
 *
 * The JSON is written by the recipes sync (weaviate/recipes,
 * .docs/scripts/sync_docs.py). Each run recomputes the targets of its own rules
 * and drops a rule whose page is back. Its rules also carry "notebook" and
 * "sha", which this plugin ignores. Entries look like
 * {"from": "/weaviate/recipes/<slug>", "to": "<target>"}, where the target
 * is a notebook URL under https://github.com/weaviate/recipes/blob/ or an
 * internal recipe path such as /weaviate/recipes/<new-slug>.
 *
 * The rules are not forced (no `!`), so a page that exists at `from` always
 * wins. A recipe that becomes a page again therefore needs no cleanup here,
 * and the build warns about the dead rule. An internal target that is not a
 * page in the build fails it.
 */

const fs = require("fs");
const path = require("path");

const DATA = path.join(__dirname, "..", "..", "data", "recipes-redirects.json");
const FROM = /^\/(weaviate|query-agent)\/recipes\/[^\s/]+$/;
const TO_GITHUB = /^https:\/\/github\.com\/weaviate\/recipes\/blob\/[^\s]+\.ipynb$/;
const TO_INTERNAL = /^\/(weaviate|query-agent)\/recipes\/[a-z0-9][a-z0-9_-]*$/;

function loadRules() {
  const rules = JSON.parse(fs.readFileSync(DATA, "utf8"));
  if (!Array.isArray(rules)) {
    throw new Error(`${DATA}: expected a JSON array`);
  }
  const seen = new Set();
  rules.forEach((rule, i) => {
    const where = `${DATA} entry ${i}`;
    if (!rule || typeof rule.from !== "string" || !FROM.test(rule.from)) {
      throw new Error(
        `${where}: "from" must look like /weaviate/recipes/<slug> or /query-agent/recipes/<slug>`
      );
    }
    if (
      typeof rule.to !== "string" ||
      !(TO_GITHUB.test(rule.to) || TO_INTERNAL.test(rule.to))
    ) {
      throw new Error(
        `${where}: "to" must be a notebook URL under https://github.com/weaviate/recipes/blob/ or a path like /weaviate/recipes/<slug> or /query-agent/recipes/<slug>`
      );
    }
    if (rule.to === rule.from) {
      throw new Error(`${where}: "to" equals "from" (${rule.from})`);
    }
    if (seen.has(rule.from)) {
      throw new Error(`${where}: duplicate "from" ${rule.from}`);
    }
    seen.add(rule.from);
  });
  return rules;
}

module.exports = function recipesRedirectsPlugin() {
  return {
    name: "recipes-redirects",

    // Validate while loading, so bad data fails `docusaurus start` too.
    async loadContent() {
      return loadRules();
    },

    getPathsToWatch() {
      return [DATA];
    },

    async postBuild({ outDir, content, routesPaths }) {
      const rules = content || [];
      // build-dev sets trailingSlash: true, so compare without it.
      const routes = new Set((routesPaths || []).map((r) => r.replace(/\/$/, "")));
      for (const rule of rules) {
        if (routes.has(rule.from)) {
          console.warn(
            `[recipes-redirects] ${rule.from} is a page again, so its redirect never fires. Remove it from src/data/recipes-redirects.json.`
          );
        }
        if (TO_INTERNAL.test(rule.to) && !routes.has(rule.to)) {
          throw new Error(
            `[recipes-redirects] ${rule.from} redirects to ${rule.to}, which is not a page in this build. Fix src/data/recipes-redirects.json.`
          );
        }
      }
      if (rules.length === 0) return;
      const lines = [
        "",
        "# Recipe pages that left the docs. Generated from src/data/recipes-redirects.json.",
        ...rules.map((rule) => `${rule.from}  ${rule.to}  301`),
        "",
      ];
      // Append, in case anything else ever ships a _redirects file.
      fs.appendFileSync(path.join(outDir, "_redirects"), lines.join("\n"));
    },
  };
};

import React from "react";
import DocSidebar from "@theme-original/DocSidebar";
import { isActiveSidebarItem } from "@docusaurus/plugin-content-docs/client";
import { recipeLandingForPath } from "@site/src/components/RecipeHeader/landings";

// A generated recipe page that the sidebar does not list highlights its
// landing instead, so the sidebar never needs one entry per recipe.
export default function DocSidebarWrapper(props) {
  const { sidebar, path } = props;
  const landing = recipeLandingForPath(path);
  if (!landing || (sidebar || []).some((item) => isActiveSidebarItem(item, path))) {
    return <DocSidebar {...props} />;
  }
  return <DocSidebar {...props} path={landing.to} />;
}

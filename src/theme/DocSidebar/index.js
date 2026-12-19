import React from "react";
import DocSidebar from "@theme-original/DocSidebar";
import { unlistedRecipeLanding } from "@site/src/components/RecipeHeader/landings";

// A generated recipe page that the sidebar does not list highlights its
// landing instead, so the sidebar never needs one entry per recipe.
export default function DocSidebarWrapper(props) {
  const landing = unlistedRecipeLanding(props.path, props.sidebar);
  return landing ? <DocSidebar {...props} path={landing.to} /> : <DocSidebar {...props} />;
}

// src/components/RecipeHeader/BackLink.jsx
//
// Back button to the recipe landing, rendered in the doc header row beside the
// Copy page button. DocItem/Layout passes the landing and renders it only on
// generated recipe pages that the sidebar does not list.
import React from "react";
import Link from "@docusaurus/Link";
import styles from "./styles.module.css";

export default function RecipeBackLink({ landing }) {
  if (!landing) return null;
  return (
    <Link className={styles.backLink} to={landing.to}>
      {/* Same icon size and stroke as the ContextualMenu icons */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={styles.backLinkIcon}
      >
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
      <span>See all {landing.label}</span>
    </Link>
  );
}

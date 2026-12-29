// The Hampa brand palette (docs/engineering/14-brand.md). CSS reads it from
// src/styles/tokens.css; this copy is for places CSS can't reach (viewport theme colour).
// A test keeps the two in sync.
export const BRAND = {
  yellow: "#ffd401",
  green: "#005246",
  cream: "#ffefca",
  khaki: "#b39f6b",
} as const;

// --background in .dark: green 40% + black.
export const BRAND_DARK_BACKGROUND = "#00211c";

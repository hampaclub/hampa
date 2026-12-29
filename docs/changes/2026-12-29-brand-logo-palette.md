---
title: Hampa logo and colour palette
type: change
date: "2026-12-29"
version: "0.2.0"
pr: "https://github.com/hampaclub/hampa/pull/8"
issue: ""
tags: [change, brand, design]
---

# Hampa logo and colour palette

## What

The site uses the official Hampa logo and the four Hampa colours: yellow `#FFD401`, green `#005246`, cream `#FFEFCA` and khaki `#B39F6B`. The header is a green band carrying the yellow logo, in light and dark mode. A new handbook page, [14-brand.md](../engineering/14-brand.md), and agent rule R13 make these the only logo and colours for all future work.

## Why

The owner provided the logo and palette and asked that every future change uses them.

## Decisions

- The logo is yellow and almost invisible on light backgrounds (1.35:1), so it only sits on green or the dark background. The header is green in both themes and uses the dark-theme tokens for its controls.
- Every theme colour is one of the four or mixed from them, with its contrast checked against WCAG AA. Khaki is never used for text (2.5:1 on light), only for borders and decoration.
- The only colour outside the palette is the soft terracotta for errors, because failure states are never red (01-product-scope).
- The palette values live in `tokens.css` and `src/lib/brand.ts`. A test keeps them equal and fails on raw hex colours in components.
- The app icon keeps its H, recoloured to the exact palette. An SVG version of the logo would be sharper; the PNG is used until there is one.
- Logo clear space, the 24 px minimum height and one logo per screen are proposed defaults in 14-brand.md, for the owner to confirm.
- `.design-inbox/` is git-ignored: a local hand-over folder for design files.
- Minor version (0.2.0): the first visible feature change since H0.

## Handbook pages updated

- New: [14-brand.md](../engineering/14-brand.md).
- [00-handbook-index.md](../engineering/00-handbook-index.md), [01-product-scope.md](../engineering/01-product-scope.md), [09-engineering-standards.md](../engineering/09-engineering-standards.md).
- `AGENTS.md` R13; the `i18n-rtl` and `self-review` skills and the `reviewer` agent.

## Follow-ups

- Input borders in light mode are about 1.4:1, below the 3:1 WCAG asks for (unchanged from before). Fix when the first form arrives in H1.
- If an SVG of the logo exists, replace the PNG and make the app icons from it.

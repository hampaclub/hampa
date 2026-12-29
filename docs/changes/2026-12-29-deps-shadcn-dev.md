---
title: shadcn and tw-animate-css become dev dependencies
type: change
date: "2026-12-29"
version: "0.2.3"
pr: "https://github.com/hampaclub/hampa/pull/11"
issue: ""
tags: [change, dependencies, security]
---

# shadcn and tw-animate-css become dev dependencies

## What

`shadcn` and `tw-animate-css` move from `dependencies` to `devDependencies`, and `tw-animate-css` goes from 1.4.0 to 1.5.0. Nothing visible changes for members.

## Why

`shadcn` is a command-line tool for adding UI components. It was listed as a runtime dependency, so production installs carried its whole tree, including packages with known advisories (hono, @hono/node-server, body-parser, cross-spawn, minimatch, fast-uri, postcss-selector-parser). `pnpm audit --prod` goes from 21 advisories (1 critical, 3 high) to 2 moderate.

Both packages are only used as CSS imports in `src/styles/globals.css`, which Tailwind reads during the build. Vercel installs dev dependencies for the build, so the site builds the same.

`tw-animate-css` 1.4.0 is marked deprecated by the registry ("versions prior to 1.5.0 are no longer maintained").

## Decisions

- `shadcn` stays at 4.22.1. Upgrading it would change the CSS it ships; that's a separate decision.
- The built CSS was compared before and after. Only the 11 `@property` rules and variable defaults of `tw-animate-css`'s enter/exit animations changed (stricter types). No colour, layout or component rule changed, and no current page uses those animations (no `animate-in`, `animate-out`, `fade-`, `zoom-` or `slide-` class anywhere in `src/`).
- The 2 remaining production advisories are `semver` 6.3.1, which Next.js itself pulls in through Babel and `styled-jsx`. They're build-time only and can't be fixed in this repo.

## Handbook pages updated

None.

## Follow-ups

None.

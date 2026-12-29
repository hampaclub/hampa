---
title: Next.js security upgrade to 16.4.6
type: change
date: "2026-12-29"
version: "0.2.1"
pr: "https://github.com/hampaclub/hampa/pull/9"
issue: "Lifous: Chore — Upgrade Next.js (security warning)"
tags: [change, security, dependencies]
---

# Next.js security upgrade to 16.4.6

## What

Next.js and `eslint-config-next` go from 16.4.2 to 16.4.6. Nothing visible changes for members.

## Why

`next build` and `next dev` warned about a known vulnerability. 16.4.2 is affected by 7 moderate advisories, all fixed in 16.4.5:

- information disclosure and cache leaks across root params in `use cache` functions (GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8)
- cross-user cache disclosure and poisoning (GHSA-rhh4-g77r-r9qj, GHSA-vvgp-ww4w-46vf)
- an SVG rejection bypass in image optimization (GHSA-7qx7-33qx-rqx2)
- HttpOnly cookie exposure on Edge routes (GHSA-f3mh-rxg3-f5g2)
- cross-client response injection when self-hosting (GHSA-pc58-hwjq-p385)

The app uses Cache Components (`cacheComponents: true`) and `next/image`, so several of these apply.

## Decisions

- **16.4.6, not 16.5.3.** It's the newest patch in the same release line: the fixes without new features. Moving to 16.5 is a separate task.
- Exact versions, as before (`--save-exact`).
- Not run through `next upgrade --agent`. The versions and advisories were checked by hand with `pnpm audit`.

## Handbook pages updated

None. The architecture page names Next.js without a patch version.

## Follow-ups

- `pnpm audit --prod` still reports advisories in packages that come from `shadcn` (hono, body-parser, cross-spawn, minimatch, semver and others). `shadcn` is a command-line tool listed as a runtime dependency. Moving it to `devDependencies` removes it from production installs. That's a separate task.
- The registry now marks `tw-animate-css@1.4.0` as deprecated ("versions prior to 1.5.0 are no longer maintained"). Not a security issue; update it with the next dependency task.

---
title: Tests for the existing H0 code, and the browser leak check
type: change
date: "2026-12-29"
version: "0.2.2"
pr: "https://github.com/hampaclub/hampa/pull/10"
issue: "Lifous: Tests — Now: cover the existing H0 code"
tags: [change, testing, security]
---

# Tests for the existing H0 code, and the browser leak check

## What

Unit tests for the code that existed before any feature, and a new CI check that no server-only secret reaches the browser. The test count grows from 20 to 115.

| File | Proves |
|---|---|
| `src/i18n/routing.test.ts` | Persian is the default; fa is right-to-left, en and de left-to-right; every URL has a language prefix |
| `src/proxy.test.ts` | The route matcher runs for pages and skips `/api`, `/trpc`, `/_next`, `/_vercel` and files. `/` goes to `/fa`; the browser language picks `en`; the language cookie wins over the browser; an unsupported language falls back to `fa`; a prefixed path isn't redirected |
| `src/lib/theme.test.ts` | Every light/dark/system case, and the startup script: stored choice, system fallback, and no crash when storage is blocked |
| `src/i18n/messages.test.ts` | Every message in fa, en and de formats with sample values: valid ICU, never the raw key, no leftover `{placeholder}` |
| `src/app/robots.test.ts` | `robots.txt` blocks everything until launch; `/favicon.ico` redirects to the icon permanently |
| `scripts/check-client-env.mts` + test | `pnpm check:client-env` after the build |

## Why

The Lifous task "Tests — Now", from the roadmap in [13-testing-strategy.md](../engineering/13-testing-strategy.md).

## Decisions

- **Leak check by value, not by name.** `.env.ci` now has distinctive dummy values for every server-only variable (`ci-dummy-…`). The check searches the browser bundle and prerendered pages for them. A leaked value is what matters; a variable name can appear harmlessly. It prints names only, never values.
- **New secrets can't skip it.** The check also fails when `.env.example` names a server-only variable that has no dummy in `.env.ci`. `.env.example` says so in its header.
- **It only proves something on a build made with the dummies.** CI loads `.env.ci` into the job; locally `pnpm build:ci` builds with it and runs the check in the same environment. When the dummies aren't loaded, the check fails instead of passing without proof (found by the reviewer).
- Verified both ways: it passes on a build with the dummies, and fails when a dummy secret is planted in a client chunk.
- Proxy tests call the current next-intl middleware directly. From H1 the proxy also refreshes the Supabase session, and the redirect logic moves to a pure `decideRedirect` function ([13-testing-strategy.md](../engineering/13-testing-strategy.md)). These tests then move with it.
- `vitest.config.mts` lets Vite resolve `next-intl`, whose ESM build imports `next/server` without an extension.
- The "fa values contain Persian script" idea was dropped as noisy, as the advisor suggested. ICU argument parity was already covered by `check:i18n`.

## Handbook pages updated

- [13-testing-strategy.md](../engineering/13-testing-strategy.md): the leak check as a kind of test.
- [09-engineering-standards.md](../engineering/09-engineering-standards.md): the CI sketch.
- `AGENTS.md` R8, the `self-review` and `testing` skills, the `.env.example` header.

## Follow-ups

Known limits of a build-time scan, accepted for now:

- It only knows the server-only names listed in `.env.example`. A variable read in code but never added there has no dummy and isn't covered.
- It finds the exact value in static chunks and prerendered pages. An encoded or split value, or one that only appears in a dynamic response at request time, isn't caught. The `hampa-security` review and keeping secrets in server-only modules stay the main protection.

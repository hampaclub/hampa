---
name: self-review
description: Check your own Hampa branch before pushing or opening a PR. Runs lint, typecheck, tests, i18n check, build and format check, smoke-tests touched routes in fa and en, scans the diff for repo-specific mistakes, runs the read-only reviewer subagent, and returns one verdict, SAFE TO OPEN or FIX FIRST. Use for "check my work", "is this ready", "review my branch", and always before pr-open.
---

# self-review

Answers one question: **can a human safely review and merge this?** This skill reports problems. It does not fix them: fix, then run it again.

## 1. Checks

From the worktree:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm check:i18n && pnpm build:ci && pnpm format:check
pnpm test:db && pnpm test:int   # needs Docker and TEST_DATABASE_URL, printed by test:db
pnpm test:smoke                 # after the build
```

Any failure → **FIX FIRST**. Show the first error of each failing command. Run `pnpm check:changes` first. If it says **Docs-only change** (`docs/**`, `*.md` outside `src/` and `public/`, and the `package.json` version bump), run only `pnpm format:check`, skip step 3, and still run the reviewer (step 4): docs are the source of truth.

## 2. Diff scan

```bash
git fetch origin main
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```

Check each item. Every hit is a finding unless the task explains it:

- [ ] **Scope**: files that the task does not need. Lockfile changes without a `package.json` change.
- [ ] **Types**: `any`, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable` without a `// why:` comment.
- [ ] **RTL**: `ml- mr- pl- pr- left- right- text-left text-right` (lint catches most). Direction icons without `rtl:rotate-180`.
- [ ] **Brand**: raw hex, rgb or Tailwind palette colours in components (use `tokens.css`); the logo off `<HampaLogo>`, on a light background, or altered; yellow text on light; khaki text (`14-brand.md`).
- [ ] **Text**: user-visible strings not in `src/i18n/messages/*.json`.
- [ ] **Server rules**: a mutation without `can()`. A Drizzle call in a router. Ledger writes outside `src/server/gamification`.
- [ ] **Secrets & env**: a new env var missing from `.env.example` (or from `.env.ci` when the build needs it). `NEXT_PUBLIC_` on anything secret. `SUPABASE_SERVICE_ROLE_KEY` imported where client code can reach it.
- [ ] **Personal data**: real names, emails or handles in fixtures or tests. `console.log` of user objects.
- [ ] **Tests**: every acceptance line is proven by a test of the right kind, the per-procedure checklist in the `testing` skill is covered, and a bug fix has its reproducing test.
- [ ] **Leftovers**: debug logs, commented-out code, TODOs without an issue number, unused files or exports your change created.
- [ ] **Version**: `package.json` bumped and a `CHANGELOG.md` entry added (else `pr-open` adds them).
- [ ] **Docs (R11)**: the handbook pages the change affects are updated, a new `docs/changes/YYYY-MM-DD-<slug>.md` exists and `docs/README.md` links to it. Missing → **FIX FIRST** (the `vault-docs` checklist).

If the diff touches auth, permissions, data, uploads, cron, headers or env vars, also run the checklist in the `hampa-security` skill. If it touches `src/db/`, also run the checklist in `db-migrations`.

## 3. Smoke test (UI or route changes)

```bash
pnpm dev   # in the background
curl -sS http://localhost:3000/api/health
```

Open every route the change touches in `/fa/…` and `/en/…` at **375 px** wide (browser tool if available), in light and dark. Look for broken RTL, overflow, untranslated keys and red or punitive failure states. If you have no browser, say so in the verdict: "smoke: HTTP only, no visual check".

Stop the dev server afterwards.

## 4. Reviewer subagent

Launch the `reviewer` subagent (OpenCode 1: `task` tool; OpenCode 2: `subagent` tool) with:

```
Base: origin/main. Worktree: <path>. Intent: <Lifous task title + one line on what done looks like>. Checks: <pass/fail summary from step 1>.
```

Give it the intent. Without one it can only guess what "correct" means. Don't review the diff again yourself on top of it.

## 5. Verdict

```
## Self-review: <branch>

VERDICT: SAFE TO OPEN | FIX FIRST

checks:   lint ✓ typecheck ✓ test ✓ i18n ✓ build ✓ format ✓
diff:     <n> files, <findings from step 2 or "clean">
smoke:    fa ✓ en ✓ at 375px | HTTP only | not needed
reviewer: <n> BLOCKER, <n> MAJOR, <n> MINOR (list BLOCKER/MAJOR with where + fix)

Next: <one thing>
```

**SAFE TO OPEN** only when every check passes, the reviewer reports no BLOCKER and no MAJOR, and the smoke test passed (or was not needed). Then load `pr-open`.

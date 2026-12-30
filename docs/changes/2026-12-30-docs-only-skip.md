---
title: Docs-only changes skip checks and deploys
type: change
date: "2026-12-30"
version: "0.2.8"
pr: "https://github.com/hampaclub/hampa/pull/16"
issue: ""
tags: [change, ci, vercel]
---

# Docs-only changes skip checks and deploys

## What

A change that only touches the documentation no longer installs, tests or builds in CI, and Vercel no longer builds a preview or a production deployment for it. Agents run only the format check for it. Members see no difference.

## Why

CI already skipped docs-only PRs, but every PR bumps the version in `package.json`, so none counted as docs-only. PRs #14 and #15 ran the full suite and two Vercel builds each.

## Decisions

- **Docs-only** = `docs/**`, `*.md` outside `src/` and `public/`, and a `package.json` whose only change is `version`. `*.md` under `src/` or `public/` stays code, because the app could ship it.
- One plain-JavaScript script decides for CI, Vercel and agents (`scripts/changes.mjs`). It runs before any install, so it has no dependencies. Whenever it can't tell (no base commit, a git error, invalid JSON), it counts the change as code.
- Renames count as two files, so moving code into `docs/` is still code. Persian file names are read safely.
- Previews never compare with the last commit alone: the version bump is a PR's last commit, so that would skip every code PR's preview. They compare with the branch's last successful deployment, or with `main`. Production compares with its last successful deployment, else the last commit (`main` is squash-only, so that is one PR).
- Production skips docs-only merges too (decided by the collaborator for the owner, 2026-12-30). The footer and `/api/health` then show the last deployed version until the next code change ships.
- The reviewer still checks docs-only PRs: docs are the source of truth and include the agent rules.
- `scripts/changes.mjs` and `vercel.json` join the "ask first" files in `opencode.jsonc` and `AGENTS.md`, since they decide what CI and Vercel skip.
- Advisor consulted on the rule, the Vercel range and the fail-safes: adopted its `--no-renames`, `-z`, `src/`/`public/` and preview-range fixes.

## Handbook pages updated

- [09-engineering-standards.md](../engineering/09-engineering-standards.md): CI and Versioning.
- `AGENTS.md` (R2, R8), the `self-review` skill, the PR template.

## Follow-ups

- Owner: check the first docs-only PR after merge. Vercel should show its deployment as "Canceled" and CI should finish in seconds.
- CI no longer runs `format:check` on docs-only PRs (it never did); the pre-commit hook and self-review cover formatting.

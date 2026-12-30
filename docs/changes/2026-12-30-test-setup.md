---
title: Test setup before H1
type: change
date: "2026-12-30"
version: "0.2.5"
pr: "https://github.com/hampaclub/hampa/pull/13"
issue: "Lifous 75f49af3-b292-4e55-85ca-4e17ba7d6cf3"
tags: [change, testing, ci]
---

# Test setup before H1

## What

The infrastructure from [13-testing-strategy.md](../engineering/13-testing-strategy.md) that doesn't need a schema:

- Vitest projects `unit`, `dom` and `int`, all in UTC.
- `pnpm test:db` starts a local `postgres:16`; `pnpm test:int` runs database tests against it; `pnpm test:smoke` checks the built app over HTTP. CI runs all three.
- A guard that refuses every database except `hampa_test` on `localhost`.
- The Supabase shim, `resetDb`, the test clock and `renderIntl`, with first component tests for the language and theme switches.

## Why

H1 brings the first tables, permissions and invites. Their tests need a real Postgres and must never be able to reach production.

## Decisions

- Two packages beyond the list approved on 2026-12-29: `@testing-library/dom` (required by the other two) and `postgres` (the driver from the stack, needed by H1 anyway).
- Agents get `pnpm test:db`, not general `docker` access: an open `docker run` can mount any folder of the machine. The existing `pnpm test*` rule covers it, so `opencode.jsonc` didn't change. This replaces "agents may run docker" from 2026-12-29.
- The guard passes separate connection fields to the driver, not the URL, so URL parameters can't change the host.
- No JSX plugin was needed for component tests.

## Handbook pages updated

- [13-testing-strategy.md](../engineering/13-testing-strategy.md): what exists now, what H1 adds, libraries.
- [09-engineering-standards.md](../engineering/09-engineering-standards.md): CI steps.
- [06-architecture.md](../engineering/06-architecture.md), [10-build-plan.md](../engineering/10-build-plan.md): the Supabase project is named `HampaClub`.
- `AGENTS.md`, `README.md`, and the `testing`, `self-review` and `db-migrations` skills.

## Follow-ups

- H1 adds what needs its schema and server code: migrations in the global setup, the Berlin reseed, factories, fakes, `callAs` / `callAnon` and `permission-cases.ts`.

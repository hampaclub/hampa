---
title: Testing strategy and structure
type: change
date: "2026-12-29"
version: "0.1.7"
pr: "https://github.com/hampaclub/hampa/pull/6"
issue: ""
tags: [change, testing, agents]
---

# Testing strategy and structure

## What

A new handbook page, [13-testing-strategy.md](../engineering/13-testing-strategy.md), and a `testing` skill set out how this repo is tested: the kinds of tests, which one to use for what, where each file lives and how it's named, the shared helpers, the checklist for every procedure, and how a feature or a bug fix gets its tests.

## Why

So every feature from H1 on is built with its tests in the same way, by people and agents alike.

## Decisions

- Real Postgres for everything that touches the database. Fakes only at the edges (auth admin, email, push).
- Tests sit next to the code: `*.test.ts` (unit), `*.int.test.ts` (integration), `*.test.tsx` (component). Shared helpers live in `src/test/`.
- No coverage percentage. Completeness tests instead: every mutation has a permission case, every table has row security, every personal-data table is exported and erased.
- Time is injected, and tests use named instants for the summer/winter time changes and ISO week 53 of 2026.
- Approved by the owner on 2026-12-29: Postgres and smoke steps in CI, integration tests required in CI, testing-library and jsdom, Playwright from H4, agents may run docker.
- Reviewed by the advisor.

## Handbook pages updated

- New: [13-testing-strategy.md](../engineering/13-testing-strategy.md).
- [09-engineering-standards.md](../engineering/09-engineering-standards.md): the Testing section now summarises 13.
- [00-handbook-index.md](../engineering/00-handbook-index.md): reading order.
- `AGENTS.md`, `self-review` and `task-start` skills.

## Follow-ups

- The infrastructure (test database, `test:int`, Vitest projects, smoke step, helpers) is built by the Lifous task "Tests — Setup before H1".
- Allowing `docker` in `opencode.jsonc` is part of that task.

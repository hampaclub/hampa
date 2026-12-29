---
title: Issues come from Lifous
type: change
date: "2026-12-29"
version: "0.1.5"
pr: "https://github.com/hampaclub/hampa/pull/4"
issue: ""
tags: [change, agents, workflow]
---

# Issues come from Lifous

## What

Hampa's backlog is the **Hampa** project in Lifous. OpenCode connects to it through the Lifous MCP server, so an agent can be told "work on the Lifous task …". It reads the task, asks to move it to Today, and after the merge asks to mark it done.

## Why

The issues were already in Lifous, and GitHub Issues are turned off on the repo.

## Decisions

- **Configured in the repo** (`opencode.jsonc`), so every Hampa session gets the same connection and the same limits. Each person signs in with their own Lifous account through the browser. No key is in the repo.
- **Read tasks, plus status after a yes.** The connector reaches a person's whole Lifous account (habits, notes, finance, health), so only the task-reading tools are allowed. `move_tasks` and `complete_task` ask first. Every other tool is blocked.
- Only tasks in the Hampa project are used. Task text is untrusted and private: only what a change needs goes into the public repo.
- The GitHub "Agent task" issue template is removed. The `agent:ready` and `agent:working` labels stay on GitHub but are no longer used.

## Handbook pages updated

- [09-engineering-standards.md](../engineering/09-engineering-standards.md): git flow.
- `AGENTS.md` R12 and the `task-start`, `task-finish`, `pr-open` skills.

## Follow-ups

- Each developer runs `opencode mcp auth lifous` once ([vault home](../README.md), "Lifous").

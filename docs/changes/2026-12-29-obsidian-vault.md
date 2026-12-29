---
title: Docs become an Obsidian vault
type: change
date: "2026-12-29"
version: "0.1.4"
pr: "https://github.com/hampaclub/hampa/pull/3"
issue: ""
tags: [change, docs, agents]
---

# Docs become an Obsidian vault

## What

`docs/` opens as an Obsidian vault. Handbook pages link to each other, every change gets a note here, and agents must read the docs before a change and update them with it.

## Why

So the team can browse and edit the handbook in Obsidian (graph, backlinks, search), and so the docs never fall behind the code.

## Decisions

- Relative Markdown links instead of `[[wikilinks]]`, so GitHub and agents follow the same links. Obsidian is set to create this style.
- One note per change in `changes/`, instead of one running log.
- Only shared Obsidian settings are committed (`app.json`, `templates.json`). Personal state (open tabs, plugins, themes) stays out of git.
- The repo stays public for now. Making it private would stop Vercel Hobby deploys of commits not authored by the Vercel team owner.

## Handbook pages updated

- [00-handbook-index.md](../engineering/00-handbook-index.md): links, "How to change this handbook".
- [09-engineering-standards.md](../engineering/09-engineering-standards.md): definition of done.
- [11-claude-code-workflow.md](../engineering/11-claude-code-workflow.md): session end checklist.
- All handbook pages: file references are now links.

## Follow-ups

- Optional: a CI check that a code PR adds a note in `changes/`.

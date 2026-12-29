---
title: Hampa docs, vault home
type: index
status: active
updated: 2026-12-29
tags: [home]
---

# Hampa docs

This folder (`docs/`) is an [Obsidian](https://obsidian.md) vault and plain Markdown at the same time. GitHub, agents and Obsidian read the same files. Links are relative Markdown links (`[text](file.md)`), never `[[wikilinks]]`, so they work everywhere.

## Start here

- [Engineering handbook](engineering/00-handbook-index.md): what to build and how. Locked decisions win.
- [Product scope](engineering/01-product-scope.md): what Hampa is, and what Phase 1 is not.
- [Build plan](engineering/10-build-plan.md): phases H0–H10.

## Folders

| Folder | Holds | Changes when |
|---|---|---|
| `engineering/` | The handbook: scope, roles, data model, features, architecture, standards | A decision or a behaviour changes. Update the page in the same PR as the code |
| `changes/` | One note per change (feature, fix, decision): what, why, decisions, links | Every PR adds one |
| `templates/` | Note templates (Obsidian → Templates → Insert template) | Rarely |

## Rules (AGENTS.md R11)

1. **Read first.** Before any change, read this page, the handbook pages for the area and recent notes in `changes/`.
2. **Update always.** Every feature, fix or decision updates the handbook pages it affects, and adds a change note `changes/YYYY-MM-DD-<slug>.md` from [the template](templates/change-note.md).
3. The vault is part of the **public** repo. No secrets, no members' personal data, nothing about other companies or private projects.
4. Edit on a branch, like code. `main` changes only through a reviewed PR.

## Change notes

Newest first. Obsidian also lists them in the file explorer, sorted by name.

- [2026-12-29 Docs become an Obsidian vault](changes/2026-12-29-obsidian-vault.md)

---
title: Hampa docs, vault home
type: index
status: active
updated: 2026-12-30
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

## Lifous: where the issues are

The backlog lives in the **Hampa** project in [Lifous](https://www.lifous.com), not in GitHub Issues. OpenCode reads it through the `lifous` MCP server configured in `opencode.jsonc` (AGENTS.md R12). Agents can read Hampa tasks, and move or complete them only after you say yes. Nothing else in your Lifous account is reachable.

Sign in once per machine with **your own** Lifous account (no key, nothing stored in the repo):

1. Open a terminal in the repo: `cd ~/hampa`.
2. Run `opencode mcp auth lifous`. Your browser opens a Lifous page, "Connect … to Lifous". Press **Allow**.
3. Check: `opencode mcp list` shows `lifous` as connected.
4. In OpenCode, try: `List the open tasks in the Lifous project Hampa`.

The sign-in lasts up to 90 days of use. To disconnect: Lifous → **Settings → Integrations → Connected apps**, or `opencode mcp logout lifous`.

## Change notes

Newest first. Obsidian also lists them in the file explorer, sorted by name.

- [2026-12-30 Docs-only changes skip checks and deploys](changes/2026-12-30-docs-only-skip.md)
- [2026-12-30 Project status stays in Lifous](changes/2026-12-30-status-in-lifous.md)
- [2026-12-30 Project status and H1 handover](changes/2026-12-30-h1-handover.md)
- [2026-12-30 Test setup before H1](changes/2026-12-30-test-setup.md)
- [2026-12-30 Email setup and processor list](changes/2026-12-30-email-and-processors.md)
- [2026-12-29 shadcn and tw-animate-css become dev dependencies](changes/2026-12-29-deps-shadcn-dev.md)
- [2026-12-29 Tests for the H0 code and the leak check](changes/2026-12-29-h0-unit-tests.md)
- [2026-12-29 Next.js security upgrade to 16.4.6](changes/2026-12-29-nextjs-security-upgrade.md)
- [2026-12-29 Hampa logo and colour palette](changes/2026-12-29-brand-logo-palette.md)
- [2026-12-29 Testing roadmap per phase](changes/2026-12-29-testing-roadmap.md)
- [2026-12-29 Testing strategy and structure](changes/2026-12-29-testing-strategy.md)
- [2026-12-29 Member ids and account deletion fixed](changes/2026-12-29-users-auth-erasure.md)
- [2026-12-29 Issues come from Lifous](changes/2026-12-29-lifous-issues.md)
- [2026-12-29 Docs become an Obsidian vault](changes/2026-12-29-obsidian-vault.md)

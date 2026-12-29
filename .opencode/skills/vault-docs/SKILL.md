---
name: vault-docs
description: Read and update the Hampa Obsidian vault (docs/). Use before any change to read the right handbook pages and recent change notes, and with every feature, bug fix, chore or decision to update the affected handbook pages and add a change note in docs/changes/. Covers note frontmatter, relative Markdown links (no wikilinks), the change-note template and what never goes in the vault.
---

# vault-docs

`docs/` is an Obsidian vault and plain Markdown. Humans read it in Obsidian; agents and GitHub read the same files. The rule is in AGENTS.md R11.

## 1. Before a change: read

1. `docs/README.md` (vault home).
2. The handbook pages for the area, from the "Where to look" table in `AGENTS.md`.
3. Recent change notes: `ls docs/changes | tail -10`. Read those that touch your area. They hold decisions the handbook may not show yet.
4. If code and docs disagree, **stop and ask** which one is right. Don't silently follow either.

## 2. With the change: update

### Handbook pages

Update every page under `docs/engineering/` whose behaviour, rule, flow, table, formula, env var or decision your change alters: a new column belongs in `03-data-model.md`, a new permission in `02`, a feature flow in `04`, and so on.

- Edit the page in place. Keep its structure. Don't append a "changes" section.
- Set `updated: YYYY-MM-DD` in its frontmatter.
- `status: locked` pages change only for a decision a human made. Say who decided and when in the change note.

### Change note

One per PR: `docs/changes/YYYY-MM-DD-<slug>.md`, with the same slug as the branch.

```bash
cp docs/templates/change-note.md docs/changes/$(date +%F)-<slug>.md
```

Replace the `{{…}}` placeholders (Obsidian fills them when a human inserts the template). Fill `version`, `issue` and, after the PR exists, `pr` (the full URL). Every section gets content or "None".

Then add a line at the **top** of the "Change notes" list in `docs/README.md`:

```markdown
- [YYYY-MM-DD Title](changes/YYYY-MM-DD-<slug>.md)
```

## Format rules

- **Links**: relative Markdown links, `[03-data-model.md](../engineering/03-data-model.md)`. Never `[[wikilinks]]`. GitHub doesn't render them.
- **Frontmatter**: every note starts with YAML: `title`, `type` (`reference`, `standard`, `plan`, `index`, `change`), `status` or `date`, `updated` for handbook pages, and `tags` as a list.
- One `#` heading, the same as `title`.
- Images go in `docs/attachments/`. Never screenshots with real members' data.
- Prettier formats Markdown. Run `pnpm format` before committing.

## Never in the vault

The repo is public: no secrets, keys or connection strings; no real members' names, emails or handles; nothing about other companies, clients or private repositories.

## Check

- [ ] The pages your change affects are updated, with `updated:` dates.
- [ ] A change note exists, and `docs/README.md` links to it.
- [ ] `rg -n '(^|[^`])\[\[' docs/` finds no wikilinks. Mentions inside backticks are fine.
- [ ] Every relative link points to a file that exists.
- [ ] `pnpm format:check` passes.

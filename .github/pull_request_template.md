## What

<!-- One or two lines. For Lifous work: "Lifous task: <id>" and its title. -->

## Why

## How verified

<!-- Commands run, routes smoke-tested (fa + en at 375px), screenshots for UI. Agents: paste the self-review verdict block. -->

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm check:i18n && pnpm build:ci` (docs-only per `pnpm check:changes`: `pnpm format:check` only)
- [ ] Touched routes checked in `fa` and `en` at 375px (or: no UI change)
- [ ] Docs: affected handbook pages updated, and a change note in `docs/changes/` linked from `docs/README.md`

## Version

<!-- old → new, and the CHANGELOG.md section. Patch for fixes/docs/tooling, minor for features or schema. -->

## Risk / rollback

<!-- Schema, auth, permissions, gamification, env vars, owner actions after merge (migrate, Vercel env), how to revert. "None" is a valid answer. -->

## Guessed / decisions

<!-- Every assumption the docs did not settle, advisor consultations, and copy a native speaker should check. "None" if none. -->

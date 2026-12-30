---
title: Engineering Standards
type: standard
status: locked
updated: 2026-12-30
---

# Engineering standards

## Non-negotiables

1. TypeScript strict; no `any` to silence errors; no disabled lint rule without a `// why:` comment.
2. **Typecheck + lint + tests + build pass locally before "done".** Then boot `next dev` and smoke the routes the change touched, in `fa` and one LTR locale, at 375px.
3. Semantic tokens only in components (colours, spacing, radius from `tokens.css` / Tailwind theme). No raw hex. Colours and the logo follow [14-brand.md](14-brand.md).
4. No new dependency outside [06-architecture.md](06-architecture.md) without asking.
5. Schema lives in `src/db/schema`; never create or alter tables in the Supabase dashboard.
6. Logical CSS properties only (RTL). `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-` fail lint.
7. XP/GEM/level/streak only via `src/server/gamification`. No other module writes to the ledgers.
8. Every mutation calls `can()`.

## Versioning — every change bumps the version

- `package.json` `version` is the app version, shown in the footer and in `/api/health`.
- Semver: **patch** for fixes/copy, **minor** for a feature or schema change, **major** only for the launch (`1.0.0`) and later breaking relaunches.
- Each PR bumps the version in its last commit; `CHANGELOG.md` in the repo gets a line under the new version. A docs-only PR still bumps it, but isn't deployed (§CI), so the footer and `/api/health` show the last deployed code version until the next code change ships. Tag `v{version}` on merge to `main` (manual `git tag` + push, no release workflow — saves CI).

## Git flow

- `main` is deployable. **Never commit to `main` directly.**
- Work starts from a task in the **Hampa** project in Lifous (the backlog; GitHub Issues are off). Branch `feat/h3-events`, `fix/…`, `chore/…` → PR → Vercel preview → review → squash-merge.
- Agents may commit, push their own branch and open a **draft** PR on their own. A plan → "go" stop stays for schema, auth/permissions, gamification, new dependencies and CI/agent config. Marking ready and merging are human-only (decided 2026-12-29; rules in `AGENTS.md`).
- PR description: what, why, how verified, version bump, anything guessed.

## CI budget (GitHub Actions)

The repo is public (Actions minutes are free for public repos), but keep it lean anyway:

```yaml
# .github/workflows/ci.yml
on:
  pull_request:
    branches: [main]
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - checkout · setup-node 22 (cache: pnpm) · pnpm i --frozen-lockfile
      - pnpm lint && pnpm typecheck && pnpm test && pnpm check:i18n
      - pnpm test:db (starts postgres:16) && pnpm test:int
      - pnpm build && pnpm check:client-env && pnpm test:smoke
```

- **One job, PRs only** (no `push` trigger — Vercel builds `main` anyway).
- `timeout-minutes: 10`, `cancel-in-progress`.
- **No `schedule` workflows, ever.** Cron work runs on Vercel ([06-architecture.md](06-architecture.md)).
- No deploy workflow — Vercel Git integration deploys previews and production.
- Dependabot: security updates only.
- Docs-only PRs skip the heavy steps **inside** the job, not via `paths-ignore`: `check` is a required status on `main`, and a path-filtered workflow never reports, which would block the merge.
- **Docs-only** = every changed file is under `docs/` or a `*.md` outside `src/` and `public/`, plus at most a `package.json` whose only change is `version`. One script decides, `scripts/changes.mjs`: CI (`--ci`), Vercel's `ignoreCommand` in `vercel.json` (`--vercel`) and agents (`pnpm check:changes`). When it can't tell, it counts the change as code and everything runs.
- **Vercel doesn't build docs-only changes**, neither previews nor production. Previews compare with the branch's last successful deployment or with `main`; production with its last successful deployment, else the last commit (`main` is squash-only, so that is one PR). A human can force a build: Vercel → Deployments → Redeploy, without "Use project's Ignore Build Step".

Build with dummy env values in CI (`.env.ci` committed, no secrets) so `next build` passes without touching Supabase.

## Testing

The full strategy, structure and conventions are in [13-testing-strategy.md](13-testing-strategy.md). In short:

| Kind | Required |
|---|---|
| Unit (Vitest, `*.test.ts`) | Must: every rule and formula, the permission matrix, time windows |
| Integration (Vitest + local Postgres, `*.int.test.ts`) | Must, and required in CI (decided 2026-12-29): every tRPC procedure and database service, races, row security, export and erasure |
| Component (`*.test.tsx`, `@testing-library/react`) | Where a component has its own logic |
| Smoke (`scripts/smoke.mts` after the build) | Headers, redirects, `noindex` |
| E2E (Playwright, local only, not in CI) | One path: invite → signup → approve → register → coach checklist → profile shows XP |
| Manual | RTL screens, PWA install, push on a real Android + iOS |

Tests ship in the same PR as the feature; a bug fix starts with a failing test.

## Code style

Prettier (with `prettier-plugin-tailwindcss`) decides formatting. Named exports. Colocate component + test. Comment the *why*, especially tunable numbers (point to [05-gamification.md](05-gamification.md)). Server code in `src/server/<domain>/` as plain functions; routers are thin.

## Definition of done (per build phase)

- "Done when" from [10-build-plan.md](10-build-plan.md) verified by running it.
- Lint, typecheck, tests, i18n check, build pass.
- Smoke-tested in `fa` + `en` at 375px and desktop.
- No red/punitive UI in failure states.
- `.env.example` updated if a variable was added.
- Version bumped, `CHANGELOG.md` line added.
- Affected handbook pages updated, and a change note added in `docs/changes/` (AGENTS.md R11).

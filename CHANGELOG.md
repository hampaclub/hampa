# Changelog

All notable changes to HampaClub.com. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow [semver](https://semver.org/).

## [0.2.8] - 2026-12-30

### Changed

- Changes that only touch the documentation no longer run the full checks or build and deploy the site.

## [0.2.7] - 2026-12-30

### Changed

- The handbook points to the task list for the project status instead of keeping its own copy.

## [0.2.6] - 2026-12-30

### Changed

- The handbook now shows where the project stands, what is ready for the next phase and how it is planned.

## [0.2.5] - 2026-12-30

### Added

- Tests can now run against a real local database, and every change is also checked against the built app. Tests can't connect to the production database.

## [0.2.4] - 2026-12-30

### Changed

- The handbook now describes how Hampa sends and receives email, and which companies handle members' data and under which agreement.
- Decided: members will log in with email and password. There will be no login by email link.

## [0.2.3] - 2026-12-29

### Security

- Tools that are only needed while building the site are no longer installed in production, which removes 19 known security issues from the production install.

## [0.2.2] - 2026-12-29

### Added

- Tests for languages, text direction, language redirects, the theme, every translation and `robots.txt`.
- A check on every pull request that no secret from the server can end up in what the browser downloads.

## [0.2.1] - 2026-12-29

### Security

- Next.js updated to 16.4.6, which fixes seven known security issues, including cache and cookie leaks.

## [0.2.0] - 2026-12-29

### Added

- The Hampa logo in the header, on a green band that reads well in light and dark mode.
- The official Hampa colours everywhere: yellow, green, cream and khaki, with readable text in both themes.

### Changed

- The app icon and the browser bar use the exact Hampa green and yellow.

## [0.1.8] - 2026-12-29

### Added

- The testing strategy now has a roadmap: which tests each build phase adds, and when.

## [0.1.7] - 2026-12-29

### Added

- A testing strategy for the code (`docs/engineering/13-testing-strategy.md`) and a `testing` skill for agents: which tests to write, where they live, and how every feature gets its tests.

## [0.1.6] - 2026-12-29

### Fixed

- The handbook no longer contradicts itself about deleting an account: the member record keeps its id without a hard link to the login account, so deleting the login keeps other members' match history intact. Deletion now runs in two steps, with an automatic retry.

## [0.1.5] - 2026-12-29

### Added

- Agents read Hampa's issues from the Hampa project in Lifous, through the Lifous MCP connector. They may move a task to Today or mark it done only after you agree. Everything else in a Lifous account stays out of reach.

### Removed

- The GitHub "Agent task" issue template. Issues live in Lifous.

## [0.1.4] - 2026-12-29

### Added

- The `docs/` folder opens as an Obsidian vault, with a home page, a change-note template and one note per change in `docs/changes/`.
- Agent rule R11 and the `vault-docs` skill: read the docs before any change, and update them with every change.

### Changed

- Links between handbook pages are now clickable, in Obsidian and on GitHub.

## [0.1.3] - 2026-12-29

### Added

- Rules for AI agents working on the code (`AGENTS.md`): every task on its own branch and draft pull request, no access to production, secrets or members' data.
- Agent skills for starting a task, self-review, opening a pull request, cleaning up, security and GDPR review, database migrations, translations and right-to-left layout, and asking the advisor.
- A read-only reviewer and a read-only advisor agent, and OpenCode permissions that hard-block pushes to `main`, merges, Vercel and Supabase production commands, env files and folders outside the repo.
- A pull request template and an "Agent task" issue template.

### Changed

- Agents may now commit, push their own branch and open a draft pull request without asking. Schema, auth, gamification, new dependencies and CI changes still need a plan approved first. Merging stays human-only.
- The pre-commit hook refuses commits on `main`.

## [0.1.2] - 2026-12-29

### Changed

- The README now shows the current version.

## [0.1.1] - 2026-10-21

### Fixed

- Pull requests that only change documentation can be merged again: the required check now always reports, and skips the build steps when only docs changed.

## [0.1.0] - 2026-10-20

### Added

- First scaffold of the app: a placeholder home page in Persian (right-to-left, default), English and German.
- Light and dark theme that follows your system setting, with a switch to choose.
- `/api/health` reports the running version.
- Checks that run on every pull request: lint, types, tests, translations and a production build.

---
title: Testing Strategy
type: standard
status: active
updated: 2026-12-30
tags: [handbook, testing]
---

# Testing strategy

How tests are written in this repo: which kinds exist, where each one lives, how to write it, and how a feature gets its tests. Agents load the `testing` skill, which has the commands and the working checklist. The budget and CI rules are in [09-engineering-standards.md](09-engineering-standards.md).

## Principles

1. **Test what would hurt members if it were wrong:** permissions, XP and GEM ledgers, account deletion and export, time windows (QR, invites, streaks, reminders), and anything that decides who sees what.
2. **Tests ship with the feature, in the same PR.** A feature PR without its tests is not done. A bug fix starts with a test that fails because of the bug.
3. **Anything that touches the database is tested against a real Postgres.** Never mock Drizzle or SQL. A mocked database hides exactly the bugs that matter: transactions, constraints, row security.
4. **Fakes only at the edges:** the Supabase Auth admin API, Resend and web push. They are passed in through the request context, never imported directly by the code under test.
5. **Time is a parameter.** Server code takes `now` from the context clock and never calls `Date.now()` or SQL `now()` for a business rule. Tests use fixed instants.
6. **Tests never touch production.** The database helper reads only `TEST_DATABASE_URL`, and refuses any host other than `localhost` and any database not named `hampa_test`.
7. **No coverage percentage.** Completeness comes from completeness tests instead (see below).
8. **Deterministic.** No sleeps, no real network, no test that depends on another test or on the order tests run in.

## Kinds of tests

| Kind | Tests | Where | File name | Database | In CI |
|---|---|---|---|---|---|
| **Unit** | Pure functions: formulas, rules, time windows, parsing, `can()` decisions, redirect decisions | Next to the code | `x.test.ts` | No | Yes |
| **Integration** | tRPC procedures and `src/server/<domain>` services with the real schema: flows, permissions, transactions, races, row security | Next to the code | `x.int.test.ts` | Local `postgres:16` with the Supabase shim | Yes |
| **Component** | React components with their own logic: forms, button states, `dir`, labels | Next to the component | `x.test.tsx` | No | Yes |
| **Leak check** | No server-only env value in what the browser downloads (`.next/static`, prerendered pages) | `scripts/check-client-env.mts` | — | No | Yes |
| **Smoke** | The built app over HTTP: security headers, redirects, `noindex`, 404 for stray paths | `scripts/smoke.mts` | — | No | Yes |
| **End-to-end** | The one main path through the real UI | `e2e/` | `x.spec.ts` | `supabase start` (real local Auth + Postgres), never plain `postgres:16` | No, local only |
| **Manual** | Real phones: RTL screens, installing the app, push | The PR description | — | — | — |

jsdom has no layout engine, so right-to-left placement is not a component-test concern. It's covered by the lint rule, the manual phone check and the end-to-end test.

## Which kind for what

| You are writing | Test it with |
|---|---|
| A formula or rule with no I/O (XP, level, streak, window, token) | Unit |
| A `can()` rule | Unit: a row in `permission-cases.ts` |
| A tRPC procedure or a service that reads or writes the database | Integration, through `callAs` / `callAnon` |
| Two requests that can race (last spot, founding link, double XP) | Integration race test |
| A new table | Nothing extra: the catalog test covers row security. If it holds personal data, add its entry to `ERASURE_RULES` and the export |
| A React component with its own logic | Component |
| A page that only lays out other components | Nothing; test the parts |
| Login and locale redirects | Unit: the pure `decideRedirect({ pathname, user })`, and `config.matcher` as a RegExp. Don't call `proxy.ts` itself: from H1 it talks to Supabase |
| Response headers, `robots`, redirects in `next.config.ts` | Smoke |
| A whole member journey | Only the one end-to-end path. Everything else is cheaper as integration |

**Not tested:** shadcn/ui primitives, Next.js and library internals, styling, rendering of async Server Components and layouts (keep pages thin instead).

## Structure

```
src/
├─ server/
│  ├─ gamification/
│  │  ├─ levels.ts
│  │  ├─ levels.test.ts               unit
│  │  └─ recompute.int.test.ts        integration
│  ├─ events/
│  │  ├─ registration.ts
│  │  └─ registration.int.test.ts     integration, incl. the last-spot race
│  ├─ auth/
│  │  ├─ permissions.ts
│  │  ├─ permissions.test.ts          unit: every row of permission-cases.ts
│  │  ├─ redirects.ts                 decideRedirect({ pathname, user }), used by proxy.ts
│  │  └─ redirects.test.ts            unit
│  ├─ erasure.ts                      exports ERASURE_RULES: Record<TableName, "delete" | "keep" | "anonymise">
│  └─ trpc/
│     ├─ context.ts                   createContextInner({ db, user, clock, mailer, push, authAdmin })
│     └─ routers/event.ts             thin; every mutation declares .meta({ action })
├─ components/events/
│  ├─ register-button.tsx
│  └─ register-button.test.tsx        component
└─ test/                              shared helpers only, no feature tests
   ├─ db/
   │  ├─ guard.ts                     refuses anything but localhost / hampa_test
   │  ├─ global-setup.ts              applies the shim, then migrates, once per run
   │  ├─ reset.ts                     resetDb(): truncate every table incl. shim auth.users, reseed Berlin, clear fakes
   │  └─ supabase-shim.sql            auth.users, roles anon/authenticated/service_role with Supabase's default grants, storage.buckets
   ├─ factories/                      makeUser(), makeUsers(n), makeSport(), makeEvent() … always test- data
   ├─ fakes/                          mailer, push, authAdmin: record calls, can be told to fail; authAdmin has a settable reauthenticatedAt
   ├─ caller.ts                       callAs(user, { now }), callAnon({ now })
   ├─ clock.ts                        at(iso), fixedClock(iso), and the named instants below
   ├─ setup-dom.ts, navigation.ts     component tests: mocked next/navigation, cleanup
   ├─ render.tsx                      renderIntl(ui, { locale }): messages, timeZone Europe/Berlin, next/navigation mocked
   └─ permission-cases.ts             the matrix from 02-roles-and-permissions.md as data
scripts/test-db.mts                   pnpm test:db, starts the local postgres:16 in Docker
scripts/smoke.mts                     pnpm test:smoke, after the build
e2e/golden-path.spec.ts               the one end-to-end test
vitest.config.mts                     projects: unit (*.test.ts, excludes *.int.test.ts), int (*.int.test.ts), dom (*.test.tsx); TZ=UTC
```

`pnpm test` runs the `unit` and `dom` projects and must pass with no database. `pnpm test:int` runs `int`, and fails rather than skipping when there's no database. `resetDb` runs from the `int` project's `setupFiles`, before every test.

**Built so far (0.2.5):** everything above that doesn't need a schema: `db/`, `clock.ts`, `render.tsx`, the Vitest projects and the smoke check. H1 adds migrations and the Berlin reseed to `db/`, and creates `factories/`, `fakes/`, `caller.ts` and `permission-cases.ts`.

**Factories:** `makeUser()` defaults to `status: "active"` and `globalRole: "member"`, and inserts only `public.users` (there is no foreign key to `auth.users`, see [03-data-model.md](03-data-model.md)). Tests of the signup trigger insert into the shim's `auth.users` instead. Elder and coach are not roles: set them through attendances and `makeSport({ coaches })`.

**Libraries:** Vitest, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, and `@playwright/test` from H4 (approved on 2026-12-29), plus `@testing-library/dom`, which the first two require (2026-12-30). No `@testing-library/jest-dom`: use plain `expect`. Anything else, including a JSX plugin for Vitest, needs a yes first.

## How to write each kind

### Unit

```ts
describe("isCheckinOpen", () => {
  it("accepts a scan 10 minutes before the start", () => {
    const window = {
      checkinOpensAt: at("2027-03-28T08:00:00Z"),
      checkinClosesAt: at("2027-03-28T14:00:00Z"),
    };
    expect(isCheckinOpen(window, at("2027-03-28T09:50:00Z"))).toBe(true);
  });
});
```

One behaviour per `it`, named "does X when Y". Inputs are written out, not computed from the code under test.

### Integration

```ts
it("waitlists the third member when capacity is 2", async () => {
  const coach = await makeUser();
  const sport = await makeSport({ coaches: [coach] });
  const event = await makeEvent({ sport, createdBy: coach, capacity: 2 });
  const [a, b, c] = await makeUsers(3);

  await callAs(a).registration.register({ eventId: event.id });
  await callAs(b).registration.register({ eventId: event.id });
  const third = await callAs(c).registration.register({ eventId: event.id });

  expect(third.status).toBe("waitlisted");
});
```

The per-procedure checklist is in the `testing` skill. The two rules behind it:

- **Permissions:** the full matrix is proven by the unit test of `can()`. An integration test only proves `can()` is wired in, by calling the procedure as one actor the matrix forbids.
- **Account status:** every procedure re-reads `users.status`. A pending, suspended or deleted member is refused even with a valid login token, except where [02-roles-and-permissions.md](02-roles-and-permissions.md) allows pending accounts (export and delete their own account).

### Races

```ts
it("gives the last spot to exactly one member", async () => {
  for (let run = 0; run < 20; run++) {
    await resetDb();
    const coach = await makeUser();
    const sport = await makeSport({ coaches: [coach] });
    const event = await makeEvent({ sport, createdBy: coach, capacity: 1 });
    const users = await makeUsers(10);
    await Promise.allSettled(
      users.map((u) => callAs(u).registration.register({ eventId: event.id })),
    );
    expect(await countRegistered(event.id)).toBe(1);
  }
});
```

Each caller uses its own connection, so the transactions really run in parallel. Use row locks or `pg_advisory_xact_lock`, never session locks: the production pooler (port 6543, `prepare: false`) breaks them. The test client uses the same options as production.

### Permissions

`src/test/permission-cases.ts` holds the matrix from [02-roles-and-permissions.md](02-roles-and-permissions.md) as rows: `actor { globalRole, status, isElder, coachOf }`, `action`, `resource`, `allowed`. `permissions.test.ts` runs `can()` for every row. When the matrix changes, the doc and this file change in the same PR.

### Components

`renderIntl(ui, { locale: "fa" })` first, then `en`. Check `dir`, accessible names and states. Use `@testing-library/user-event` for interaction. Query by role and accessible name, not by class or test id.

### Time

Use the named instants in `src/test/clock.ts`. Pick instants where UTC and Berlin disagree (for example Sunday 23:30 UTC, which is already Monday in Berlin), so a forgotten time-zone conversion fails.

| Name | Instant | Why |
|---|---|---|
| `DST_START` | 2027-03-28 (Berlin 02:00 → 03:00) | A 23-hour day |
| `DST_END` | 2027-10-31 (Berlin 03:00 → 02:00) | A 25-hour day |
| `ISO_WEEK_53` | 2026-12-28 → 2027-01-03 | 2026 has 53 ISO weeks; 1 Jan 2027 belongs to 2026-W53 |
| `YEAR_END` | 2027-W52 → 2028-W01 | A normal year boundary |

Write instants as UTC ISO strings. `TZ=UTC` in Vitest makes a forgotten `Europe/Berlin` conversion fail instead of passing by luck.

### End-to-end

One spec, `e2e/golden-path.spec.ts`, in `fa` at 375 px: invite → signup → approve → register → coach checklist → XP on the profile. It runs locally against `pnpm dev` and `supabase start`, never against a preview (previews use the production database).

## Completeness tests

Instead of a coverage number, these fail when something new is added without its tests:

- **Every mutation has a permission case.** Every mutation declares `.meta({ action })`. A test fails if a mutation has no action, or if its action has no row in `permission-cases.ts`.
- **Every table has row security.** A test reads the catalog: `relrowsecurity` on and zero policies for every table in `public`. Checking for "permission denied" isn't enough: the shim's roles could refuse for another reason.
- **Every table has an erasure rule.** `ERASURE_RULES` is typed over all table names, so a new table without a rule fails the typecheck. A test checks that every `delete` or `anonymise` table is also in the export.
- **Translations:** `pnpm check:i18n` (keys and ICU variables), plus a test that every key formats in all three languages.

## Roadmap: which tests each phase adds

Each phase writes its tests in the same PR as its code. Lifous has one "Tests — …" task per row, to track them.

| When | Tests to add | Kinds | Setup needed first |
|---|---|---|---|
| **Now (existing H0 code)** | Text direction and default language; locale redirects and the route matcher; theme logic and the startup script; every translation formats; `robots.txt` and the favicon redirect; scan of the browser files for the dummy values from `.env.ci` | Unit, CI step | None |
| **Before H1** | No feature tests. Builds the infrastructure (done in 0.2.5): Postgres and smoke steps in CI, the Supabase shim, `resetDb` and its safety checks, Vitest projects, test clock, `renderIntl` | — | — |
| **H1** login, invites, approval | First the schema-dependent helpers: migrations in the test setup, Berlin reseed, factories, fakes, `callAs`. Then: `can()` permission table; the "every mutation has an action" check; invite expiry and single use; the founding-link race; four-eyes rule; signup trigger (same id, no foreign key); GEM given once; row security catalog test; `decideRedirect`; deleted accounts refused with a valid token; migrations from empty | Unit, integration, component (signup form) | Test setup, `testing-library` and `jsdom` |
| **H2** sports, coaches, profiles | Sport suspended when its last coach leaves; coach rights only in their own sport; one audit row per role change; step-up before role changes; photo checked, re-encoded, location data removed | Unit, integration | — |
| **H3** events, waitlist, notifications | Capacity and waitlist order; the last-spot race; cron routes refuse without the secret and are safe to run twice; reminder times in Berlin time across the time changes; preferences decide the channels | Unit, integration | — |
| **H4** attendance, QR, XP | Gamification rules from [05-gamification.md](05-gamification.md) §9; streaks across ISO week 53 and the time changes; XP never given twice (checklist + QR race); undo nets zero; QR window, rolling token and rate limit; **the one end-to-end test** | Unit, integration, end-to-end | `@playwright/test`, `supabase start` |
| **H5** matches | Winner XP given once; deleting reverses it; edit only within 48 hours | Integration | — |
| **H6** follow, elders, GEMs, streaks | Elder status at exactly 10 attendances in 180 days, and lost when they drop out of the window; elders can approve; nightly Monday streak reset; followed people first; manual XP and GEM changes audited | Unit, integration | — |
| **H7** rules and consent | A major version asks every active member once; a patch asks nobody; each acceptance saved with its version and language | Integration | — |
| **H8** installable app, push | Subscribe and unsubscribe; dead subscriptions (404/410) removed with a fake sender; install and push on real phones | Integration, manual | — |
| **H9** export, deletion, security | Deletion per table in one transaction, then the auth user removed with retry; other members' history intact; export has every personal-data table; security headers; app pages not indexable | Integration, smoke | — |
| **H10** launch | Everything again on `main`, the end-to-end test, every screen right-to-left at 375 px on a real phone, install and push again | All, manual | — |

## How a feature gets its tests

1. Take the feature's "Done when" and acceptance lines (Lifous task, [04-features-phase-1.md](04-features-phase-1.md)). Write each line down next to the kind of test that proves it.
2. Write the unit tests for the rules first (formulas, windows), then the code until they pass.
3. Write one integration test file per procedure or service, with the checklist in the `testing` skill.
4. Add a `.meta({ action })` and a permission case for every new mutation.
5. Add component tests only for components with their own logic.
6. Run `pnpm test` and `pnpm test:int`, then `self-review`. In the PR, list which test proves which acceptance line.

A bug fix: first a test that reproduces the bug and fails, then the fix, and the test stays.

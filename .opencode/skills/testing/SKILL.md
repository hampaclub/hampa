---
name: testing
description: How to write tests in Hampa. Which kind of test (unit, integration with real Postgres, component, smoke, end-to-end) to use for what, where the file goes and how it is named, the commands, the helpers (makeUser, callAs, callAnon, resetDb, at, renderIntl), the per-procedure checklist, race and time tests, and how a feature or bug fix gets its tests. Use whenever you write or change code, which almost always needs tests.
---

# testing

The strategy, structure and examples are in `docs/engineering/13-testing-strategy.md`. Read it before the first test of a feature. This is the working summary.

## Rules

1. Tests ship in the same PR as the feature. A bug fix starts with a failing test.
2. Database code is tested against a real local Postgres. Never mock Drizzle or SQL.
3. Fakes only at the edges (`authAdmin`, `mailer`, `push`), passed in through the context.
4. Server code takes `now` from the context clock. No `Date.now()` or SQL `now()` in business rules.
5. Only `TEST_DATABASE_URL`, only `localhost`, only `hampa_test`. Never point a test at anything else.
6. Fake data only, prefixed `test-`. Never real members.

## Commands

| Command           | Runs                                                                                                                                                                         | Needs                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `pnpm test`       | Unit and component tests                                                                                                                                                     | Nothing. Must pass without a database |
| `pnpm test:int`   | Integration tests. Fails, never skips, without a database                                                                                                                    | `TEST_DATABASE_URL`                   |
| `pnpm build:ci`   | Builds with the `.env.ci` dummies, then the leak check: fails if a server-only value is in the browser files, a server-only name has no dummy, or the dummies weren't loaded | Nothing                               |
| `pnpm test:smoke` | Smoke checks against the built app                                                                                                                                           | `pnpm build` first                    |
| `pnpm test:e2e`   | The one end-to-end test, local only                                                                                                                                          | `pnpm dev` and `supabase start`       |

Local test database:

```bash
docker run -d --name hampa-test -p 54329:5432 \
  -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hampa_test postgres:16
export TEST_DATABASE_URL=postgres://postgres:postgres@localhost:54329/hampa_test
```

## Pick the kind

| Code                                 | Test                                                                               | File                      |
| ------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------- |
| Pure rule or formula                 | Unit                                                                               | `x.test.ts` beside it     |
| `can()` rule                         | Row in `src/test/permission-cases.ts`                                              | —                         |
| Redirect logic                       | Unit on `decideRedirect`, not `proxy.ts`                                           | `redirects.test.ts`       |
| tRPC procedure or database service   | Integration via `callAs(user)` / `callAnon()`                                      | `x.int.test.ts` beside it |
| Possible race                        | Integration race test: 20 runs, exactly one winner                                 | `x.int.test.ts`           |
| New table                            | Nothing extra (catalog test). Personal data: add to `ERASURE_RULES` and the export | —                         |
| Component with logic                 | `renderIntl(ui, { locale: "fa" })`, then `en`; check `dir`, names, states          | `x.test.tsx` beside it    |
| Headers, redirects, robots           | Smoke check                                                                        | `scripts/smoke.mts`       |
| Thin page, shadcn primitive, styling | Nothing                                                                            | —                         |

## Checklist for every procedure

- [ ] Happy path: check what is stored, not only what is returned
- [ ] Refused for one actor the permission matrix forbids (the full matrix is the unit test of `can()`)
- [ ] Refused for pending, suspended and deleted accounts, except where the matrix allows pending (export, delete own account)
- [ ] Invalid input rejected
- [ ] Mutations: declare `.meta({ action })` and add the permission case
- [ ] Ledger writes: twice changes nothing, undo nets zero
- [ ] Time windows: just inside and just outside, with the named instants from `src/test/clock.ts`
- [ ] Step-up actions: refused without a recent re-authentication (`authAdmin.reauthenticatedAt`)

## Example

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

`makeUser()` is an active member by default and inserts only `public.users`. Signup-trigger tests insert into the shim's `auth.users`. Move the clock with `callAs(user, { now: at("2027-03-28T09:50:00Z") })`. `resetDb` runs before every integration test automatically.

## Steps for a feature

1. List the acceptance lines (Lifous task, `04-features-phase-1.md`) and the test kind for each.
2. Unit tests for the rules, then the code.
3. An integration test file per procedure, with the checklist.
4. `pnpm test` and `pnpm test:int` pass. Then `self-review`.
5. In the PR, map each acceptance line to the test that proves it.

## If the infrastructure isn't there yet

Until the Lifous task "Tests — Setup before H1" is merged, there's no `test:int`, no helpers and no test database. Write unit tests with the same placement and naming. If the feature needs integration tests, stop and say that the setup task comes first.

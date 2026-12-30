---
name: db-migrations
description: Safe Drizzle + Supabase Postgres schema work in Hampa. Covers editing src/db/schema, generating migrations, RLS deny-all, triggers and storage buckets in SQL, testing against a local Postgres only, and what the owner does in production after merge. Use for any change in src/db/ (schema, migrations, seed, RLS), or a plan that needs a new table or column.
---

# db-migrations

Sources: `03-data-model.md` (the authoritative table list), `06-architecture.md` (DB, env vars) and `08-gdpr-and-security.md`. The `db:*` scripts arrive in phase H1. Before H1 there is no database: stop if a task needs one.

## Ground rules

1. **Schema changes are an "Ask first" area** (AGENTS.md R2). Plan → wait for "go".
2. **Schema only through Drizzle migrations** in the repo. Never in the Supabase dashboard, and never with `supabase db push`, which is blocked.
3. **Local Postgres only.** `docker run --rm -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:16` or `supabase start`. `DATABASE_URL` and `DIRECT_URL` in your shell point to `localhost`. If you can't confirm that, don't run `db:migrate`.
4. **Production is applied by Siavash after merge** (`pnpm db:migrate` from `main`). Never from CI, never from a preview, never by an agent.
5. **Any schema change is a minor version bump.**

## Steps

### 1. Match the data model

Read the table in `03-data-model.md` first. A table or column the doc doesn't have is a product change: the doc changes first (in the same PR, with the human's yes).

### 2. Edit the schema

`src/db/schema/<domain>.ts`, following the patterns already there:

- `uuid` primary keys, `created_at` / `updated_at` as `timestamptz` with defaults.
- Explicit foreign keys with an `onDelete` that matches the erasure rule in `03` (usually `restrict` or `set null` for anonymised rows, `cascade` only for the user's own content).
- `city_id` on `sports`, `events` and `users` (always Berlin in Phase 1, never hard-coded in logic).
- Enums as Postgres enums or check constraints, as `03` says.
- An index for every foreign key you filter by, and for every `WHERE` in a hot path.

### 3. Generate and read the migration

```bash
pnpm db:generate
git diff src/db/migrations/
```

Read the SQL. Look for: a `DROP` or `ALTER … TYPE` you didn't intend, `NOT NULL` added to a table with rows and no default, or a rename generated as drop plus add (data loss).

Don't hand-edit generated files. Put RLS, triggers, functions and storage buckets in a **custom** migration (`drizzle-kit generate --custom`), in the same PR.

### 4. RLS on every new table

```sql
alter table public.<table> enable row level security;
-- deny-all: no policies. The app connects through the server, never from the browser.
```

The anon key must not be able to read or write a row. Test: `set role anon; select * from public.<table>;` on the local DB returns 0 rows or permission denied.

### 5. Be safe while the deploy rolls out

Production order: Siavash migrates → Vercel deploys. The **old** code runs against the **new** schema for a few minutes:

- Add before you remove. A new column is nullable or has a default. Drop a column only in a later PR, after the code stops using it.
- Never rename in one step: add the new column, backfill, switch the code, drop the old one later.
- Write the down path in the PR ("to revert: …"). Drizzle has no automatic down migrations.

### 6. Test locally

```bash
pnpm db:migrate         # local DB only: needs a human yes at the prompt
pnpm db:seed            # fake test- data only
pnpm test
pnpm test:db && pnpm test:int   # its own database, wiped on every run
```

Run it twice from an empty DB and once on top of the previous `main` schema. Both must work.

### 7. GDPR follow-up

A new personal-data column or table → export, erasure and retention (`hampa-security` section G). The database step of erasure must still complete in **one transaction**; the auth user is deleted afterwards (`08-gdpr-and-security.md`, two steps).

## PR notes (in "Risk / rollback")

```
Schema: <tables/columns added/changed>
Migration: <file names>; additive: yes/no
Owner action after merge: pnpm db:migrate on main (before/after deploy: …)
Revert: <steps>
```

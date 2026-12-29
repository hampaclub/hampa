---
title: Member ids and account deletion fixed in the handbook
type: change
date: "2026-12-29"
version: "0.1.6"
pr: "https://github.com/hampaclub/hampa/pull/5"
issue: ""
tags: [change, data-model, gdpr]
---

# Member ids and account deletion fixed in the handbook

## What

The handbook contradicted itself. `users.id` was a foreign key to Supabase's `auth.users`, but account deletion deletes the `auth.users` row and keeps the anonymised `users` row. With the foreign key, the deletion would either fail or delete the member row and break other members' match history. Now `users.id` is the same id as the auth user, without a foreign key, and deletion runs in two steps.

## Why

H1 creates the schema. The conflict had to be settled before the first migration.

## Decisions

- **Same id, no foreign key** (advisor option a). The login token's user id is the member id directly, and the later mobile app uses the same ids. Rejected: a second `auth_user_id` column (an extra lookup on every request, for no gain); deleting the auth row with SQL inside our transaction (writes to a schema Supabase manages).
- **Erasure in two steps**: (1) one database transaction anonymises the member and blocks the account; (2) the admin API deletes the auth user, then the avatar is deleted and the confirmation email sent. The nightly cron retries step 2. The database step runs first, so a failure never leaves personal data behind with no retry.
- Owner approval: Mohammad, 2026-12-29, on three locked pages.

## Handbook pages updated

- [03-data-model.md](../engineering/03-data-model.md): `users.id`, erasure rule for `users`.
- [06-architecture.md](../engineering/06-architecture.md): Auth row, nightly cron (erasure retry).
- [08-gdpr-and-security.md](../engineering/08-gdpr-and-security.md): erasure steps.
- `db-migrations` skill.

## Follow-ups

- H1 tests: no foreign key from `users` to `auth.users`; an auth insert creates a member row with the same id; deleting the auth row keeps the member row; deleted members are refused on every request.
- H9 tests: after deletion the id is unchanged and the row is anonymised; with the admin API failing, the database changes stay and the retry finishes; a second run changes nothing; signing up again with the same email gets a new id and zero XP.
- H1: the signup trigger uses `security definer` and an empty `search_path`; already-issued login tokens stay valid until they expire, so the per-request status check is required.
- Open owner questions: are `username` and `display_name` empty until signup completes, or passed in sign-up metadata? Can a deleted member rejoin with a new invite? They can't be recognised.

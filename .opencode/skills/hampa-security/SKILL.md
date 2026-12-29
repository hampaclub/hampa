---
name: hampa-security
description: Hampa security and GDPR checklist for a change or a design. Covers can() authorization, server-only XP/GEM awards, Supabase RLS and keys, secrets and env vars, cron routes, rate limits, QR and invite tokens, uploads, headers and CSP, members-only routes, and personal data (export, erasure, retention, minimisation). Use for any change to auth, permissions, data, uploads, cron, headers, env vars or third-party services, and before a plan in those areas.
---

# hampa-security

Sources: `08-gdpr-and-security.md`, `02-roles-and-permissions.md`, `06-architecture.md`. Where this list and those files disagree, the files win.

Work through only the sections the change touches. Every finding needs a `file:line` and a one-line fix.

## A. Authorization

- [ ] Every new or changed tRPC **mutation** calls `can(actor, action, resource)` from `src/server/auth/permissions.ts` before it does anything.
- [ ] The action is in the permission matrix (`02-roles-and-permissions.md`). If it isn't, that is a product question: ask.
- [ ] Coach rights are checked **per sport** (🟡 in the matrix), not "is a coach somewhere".
- [ ] Pending, suspended and deleted users are refused. Only `pending_approval` may read the rules and the waiting screen.
- [ ] Four-eyes check: an approver is not the inviter, unless the approver is an admin or the owner.
- [ ] Role changes, coach changes and XP or GEM adjustments write to `audit_log`.
- [ ] Admin erase and role changes need step-up auth (re-authentication within 5 minutes).
- [ ] The UI hides actions the user can't take, **and** the server still enforces it.
- [ ] The `can()` table test covers the new action.

## B. Trust boundary

- [ ] Input is validated with zod (`src/lib/validation/`) before use, on the server.
- [ ] XP, GEMs, levels and streaks are computed in `src/server/gamification` only. The client never sends an amount or a level.
- [ ] Ledger changes run in a transaction and call `recomputeUserStats` before commit.
- [ ] No direct Supabase queries from the browser. The anon key is for Auth only.
- [ ] Error messages don't reveal whether an email exists, or another user's data.

## C. Database and Supabase

- [ ] Every new table has RLS enabled with deny-all (see `db-migrations`).
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is used only in server-only modules (`import "server-only"`), never in a file a client component can import.
- [ ] No secret starts with `NEXT_PUBLIC_`.
- [ ] New env vars: name in `.env.example`, a dummy value in `.env.ci` if the build reads it, and a note in the PR for the owner to set it in Vercel.

## D. Public surface

- [ ] Unauthenticated access is limited to: legal pages, login, signup, the invite landing `/i/[code]` and the check-in redirect. Anything new is a finding.
- [ ] Member pages are `noindex` and behind auth.
- [ ] Cron routes require `Authorization: Bearer ${CRON_SECRET}` and are idempotent (safe to run twice).
- [ ] Rate limits: QR `checkin` 10 per minute per user. Invite `resolve` limited per IP.
- [ ] Tokens: invite codes are 12 random characters, expiring and single-use. QR uses a per-event secret plus a 5-minute rolling token. Use `crypto`, never `Math.random`.

## E. Browser

- [ ] CSP allows only self, Supabase and Vercel. No new third-party script, font, frame, pixel or CDN asset (fonts are self-hosted).
- [ ] HSTS and `Referrer-Policy: strict-origin-when-cross-origin` are still set.
- [ ] No `dangerouslySetInnerHTML` on user content. Coach-written text is rendered as text.
- [ ] Map locations are plain links, not embeds.

## F. Uploads

- [ ] Type and size are checked on the server (avatar ≤ 2 MB).
- [ ] The image is re-encoded to WebP and EXIF is stripped (GPS in photos).

## G. Personal data (GDPR)

- [ ] **Minimisation**: no IP addresses, user agents, GPS, birthdate, gender or health data in app tables. A health-like feature is blocked by `08`: ask.
- [ ] **New personal-data column or table**:
  - Included in `account.export`.
  - Has an erasure rule (delete, or anonymise for shared statistical rows) in `03-data-model.md` and in `src/server/erasure.ts`.
  - Has a retention period if it isn't "lifetime of the account".
  - Has a lawful basis: contract, consent or legitimate interest (`08`).
- [ ] Consent-based processing (push, non-essential email) checks the stored preference before sending.
- [ ] Logs carry a request id, not emails, names or tokens.
- [ ] Fixtures and tests use fake `test-` data only.
- [ ] A new processor (any third-party service that receives member data) is a product and legal decision: ask.

## H. Supply chain

- [ ] No new dependency without a human yes (`06-architecture.md`, "not in the stack").
- [ ] The lockfile changes only when `package.json` changes.
- [ ] Workflow changes keep `permissions: contents: read` and use no secrets (CI needs none).

## Output

```
SECURITY: PASS | FINDINGS
1. [BLOCKER|MAJOR|MINOR] <title>
   where: <file:line>
   rule:  <section letter + doc reference>
   fix:   <one line>
Checked: <sections A–H you went through>
```

BLOCKER means it must not merge: a missing `can()`, a secret exposed, RLS missing, or personal data without an erasure rule.

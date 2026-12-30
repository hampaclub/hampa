---
title: Email setup and processor list
type: change
date: "2026-12-30"
version: "0.2.4"
pr: "https://github.com/hampaclub/hampa/pull/12"
issue: "Lifous 2be01a5f-ad7b-422b-af5b-25aa523eccfc"
tags: [change, email, gdpr]
---

# Email setup and processor list

## What

`hampaclub.com` can now receive mail (ImprovMX) and is verified for sending (Resend). The handbook describes both, and lists every company that handles members' data together with how its data processing agreement (DPA) is concluded.

## Why

ImprovMX was missing from the processor list. The old list also said to sign every DPA in a dashboard, and that Resend could keep data in the EU. The providers' own pages say otherwise.

## Decisions

- ImprovMX receives, Resend sends (Siavash, 2026-12-30).
- Resend's Ireland region covers sending only. Its account data, metadata and logs are in the US, and the privacy policy must say so.
- **Password login only, no magic link** (Siavash, 2026-12-30). H1 has less to build and test, and login doesn't depend on an email arriving. Sign-up confirmation and "forgot password" still use email. Magic links can be added later.
- Vercel previews are not in Supabase's redirect URLs (Siavash, 2026-12-30), because previews use the production database. Login is tested locally.
- Not decided, listed as open legal items: the Vercel plan and its DPA, and Gmail as the target mailbox.

## Handbook pages updated

- [01-product-scope.md](../engineering/01-product-scope.md), [04-features-phase-1.md](../engineering/04-features-phase-1.md), [10-build-plan.md](../engineering/10-build-plan.md): password login only.
- [06-architecture.md](../engineering/06-architecture.md): email DNS, Supabase SMTP and redirect URLs, password login only.
- [08-gdpr-and-security.md](../engineering/08-gdpr-and-security.md): processors, open legal items.

## Follow-ups

- Owner: countersign the ImprovMX DPA, file the Supabase and Resend DPAs, settle Vercel and Gmail before real members join.
- Owner: Resend key and `EMAIL_FROM` in Vercel, before H1.
- H7: the privacy policy names all processors in this list.

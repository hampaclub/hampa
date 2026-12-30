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
- Not decided, listed as open legal items: the Vercel plan and its DPA, and Gmail as the target mailbox.

## Handbook pages updated

- [06-architecture.md](../engineering/06-architecture.md): email DNS, Supabase SMTP.
- [08-gdpr-and-security.md](../engineering/08-gdpr-and-security.md): processors, open legal items.

## Follow-ups

- Owner: countersign the ImprovMX DPA, file the Supabase and Resend DPAs, settle Vercel and Gmail before real members join.
- Owner: Resend API keys, Supabase custom SMTP and URLs, before H1.
- H7: the privacy policy names all processors in this list.

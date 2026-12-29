---
title: Testing roadmap per phase
type: change
date: "2026-12-29"
version: "0.1.8"
pr: "https://github.com/hampaclub/hampa/pull/7"
issue: ""
tags: [change, testing]
---

# Testing roadmap per phase

## What

[13-testing-strategy.md](../engineering/13-testing-strategy.md) gets a roadmap table: which tests each step adds, from the existing H0 code through H10, which kinds of tests they are, and what setup they need first.

## Why

The strategy said how and where to write tests, but not when each one is due. The roadmap matches the "Tests — …" tasks in Lifous.

## Decisions

- Elder tests sit in H6, where elder status is built (05 §9 lists them with the H4 gamification tests).
- The end-to-end test is written in H4, when its path first exists, not at launch.

## Handbook pages updated

- [13-testing-strategy.md](../engineering/13-testing-strategy.md): new "Roadmap" section.

## Follow-ups

None.

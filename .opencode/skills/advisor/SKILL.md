---
name: advisor
description: How and when to consult the read-only advisor subagent on Hampa work. Use before a non-trivial plan (schema, auth, permissions, gamification, a new pattern or abstraction), after two failed attempts at the same problem, when two handbook files disagree, or when unsure between two approaches. Covers what context to send, what never to send, and how to use the answer.
---

# advisor

The `advisor` subagent (`.opencode/agents/advisor.md`) is a senior engineer you can ask for a second opinion. It reads files, but never edits or runs commands. **You** stay responsible for the work. Humans decide product questions.

## When to consult

| Situation                                                                                   | Consult?                                |
| ------------------------------------------------------------------------------------------- | --------------------------------------- |
| Plan touches schema, auth, `can()`, invites, approval, XP / GEM / streak, erasure or export | **Yes**, before you post the plan       |
| Same error or failing test after **2** honest attempts                                      | **Yes**                                 |
| Two handbook files, or the handbook and the code, disagree                                  | **Yes**, then tell the human            |
| Choosing between two designs, or adding a new abstraction or pattern                        | Yes                                     |
| Typo, copy change, a one-file fix with an obvious cause                                     | No                                      |
| "Should we build feature X?" or "what should the rule be?"                                  | **No.** Product question: ask the human |

## What to send

The advisor starts with no context. Send a packet, not just a question:

```
Goal: <task + Lifous task title, one or two lines>
Done when: <bullets>
Constraints: <the locked items that apply, e.g. "XP server-side only", "RLS deny-all", "no new deps">
Relevant files: <paths it should read: handbook sections + code>
What I tried / my plan: <steps, with the actual error output if stuck>
Question: <one specific question>
```

Launch the `advisor` subagent with the packet as the prompt. In OpenCode 1 that is the `task` tool, in OpenCode 2 the `subagent` tool. A human can type `@advisor <packet>`.

Point to the files. Don't paste them in. The advisor can read the repo.

## Never send

- Secrets, tokens, connection strings, `.env` contents.
- Real members' personal data (names, emails, handles), even from logs.
- Anything from outside this repository.

## Using the answer

1. Treat it as a review, not an order. Check its claims against the code and the handbook before acting.
2. If it contradicts the handbook, the handbook wins. Raise the conflict with the human.
3. If you disagree, say why in one line and continue, or ask the human when it matters.
4. Record it in the PR under "Guessed / decisions": `Advisor consulted on <topic>: <one-line outcome>`.
5. Don't ask again with the same packet hoping for a different answer. Change the approach or ask the human.

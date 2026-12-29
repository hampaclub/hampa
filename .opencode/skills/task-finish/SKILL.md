---
name: task-finish
description: Clean up after a human merged or closed a Hampa pull request. Verifies the PR state, removes the worktree and local branch, and asks to complete the Lifous task in the Hampa project. Never merges. Use for "finish the task …", "clean up", "the PR is merged".
---

# task-finish

Agents never merge. This skill runs **after** a human merged or closed the PR.

## 1. PR state

```bash
gh pr view <branch-or-number> --json number,state,mergedAt,url
```

| State                 | Action                                                                |
| --------------------- | --------------------------------------------------------------------- |
| `MERGED`              | Continue                                                              |
| `CLOSED` (not merged) | Continue, but leave the Lifous task open. Ask whether to start again. |
| `OPEN`                | **Stop.** Tell the human it is still open. Don't merge.               |
| no PR                 | **Stop.** Ask which PR or branch is meant.                            |

## 2. Lifous task

Only when the PR is `MERGED`: ask to complete the task in the Hampa project (`lifous_complete_task` with its id; OpenCode asks the human). If the PR covers only part of the task, don't complete it. Say what's left instead.

If the PR closed without a merge, leave the task as it is and tell the human.

## 3. Worktree and branch

Run from the main checkout, not from inside the worktree:

```bash
git worktree remove .worktrees/<slug>
git worktree prune
git branch -d <branch>
```

`git worktree remove` fails if the worktree has uncommitted changes. If that happens, **stop**: show `git -C .worktrees/<slug> status` and ask. Never force it. `git branch -d` refuses an unmerged branch. After a squash-merge that is expected: delete it with `-D` only when the PR state is `MERGED`.

GitHub deletes the remote branch on merge, if the repo setting is on. Otherwise leave it for the human.

## 4. Update local main

```bash
git switch main && git pull --ff-only
```

## Notes

- Release tags (`v<version>`) are made by Siavash (`09-engineering-standards.md`). Agents don't tag.
- If anything was deferred or guessed, it goes into the PR description, not into a silent TODO.

## Report

```
Lifous task: <title> completed | left open (why)
PR:       <url> MERGED
Cleaned:  .worktrees/<slug>, branch <branch>
```

---
name: task-finish
description: Clean up after a human merged or closed a Hampa pull request. Verifies the PR state, removes the worktree and local branch, releases the agent:working label and leaves a closing note on the issue. Never merges. Use for "finish issue #N", "clean up", "the PR is merged".
---

# task-finish

Agents never merge. This skill runs **after** a human merged or closed the PR.

## 1. PR state

```bash
gh pr view <branch-or-number> --json number,state,mergedAt,url
```

| State                 | Action                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `MERGED`              | Continue                                                                                  |
| `CLOSED` (not merged) | Continue, and on the issue say it was closed without a merge. Ask whether to start again. |
| `OPEN`                | **Stop.** Tell the human it is still open. Don't merge.                                   |
| no PR                 | **Stop.** Ask which PR or branch is meant.                                                |

## 2. Issue

`Closes #N` closes the issue on merge. Then:

```bash
gh issue edit <N> --remove-label "agent:working"
gh issue comment <N> --body "Done in <PR url> (v<version>)."
```

If the PR closed without a merge, still remove the label, and comment the reason if you know it.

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
Issue #N: closed, label released
PR:       <url> MERGED
Cleaned:  .worktrees/<slug>, branch <branch>
```

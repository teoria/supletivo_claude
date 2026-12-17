---
description: Write a pull request description for the current branch. Use when asked for a PR description or PR summary.
allowed-tools: Bash(git diff *) Bash(git log *)
context: fork
agent: Explore
---

## Changes on this branch

!`git diff --stat HEAD~5 2>/dev/null || true`

## Task

Write a PR description with three parts:

- **Before:** what a user or developer saw before this change.
- **After:** what they see now.
- **How to test:** the commands to run.

Keep it under 200 words. Read the changed files if the stat isn't enough.

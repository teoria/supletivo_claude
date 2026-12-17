---
description: Draft release notes from recent commits. Use when asked for release notes or a changelog.
allowed-tools: Bash(git log *)
---

## Recent commits

!`git log --oneline -30`

## Task

Group the commits into features, fixes and chores. Put breaking changes first.
Follow the layout in [template.md](template.md).
Skip merge commits and commits that only touch CI config.

# User-level setup (~/.claude/)

Files here apply to you in every project. Copy them, don't commit them to a team repo.

- `CLAUDE.md` → `~/.claude/CLAUDE.md`: your personal preferences.
- `settings.json` → merge into `~/.claude/settings.json`: a desktop notification when Claude is waiting for you.
  The command uses `osascript` (macOS). On Linux use `notify-send 'Claude Code' 'Claude Code needs your attention'`.

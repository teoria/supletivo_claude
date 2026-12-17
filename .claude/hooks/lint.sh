#!/bin/bash
# PostToolUse hook for Edit|Write: format the file that was just edited.
# Lint errors go to stderr with exit 2, so Claude reads them and fixes the code.
# Each tool is skipped if it isn't installed, so the hook never blocks on a missing tool.

f=$(jq -r '.tool_input.file_path // ""')
[ -f "$f" ] || exit 0

has() { command -v "$1" >/dev/null 2>&1; }

case "$f" in
  *.py)
    if has ruff; then
      ruff format -q "$f"
      ruff check "$f" >&2 || exit 2
    fi
    ;;
  *.sql)
    has sqlfluff && sqlfluff fix -q "$f" >/dev/null 2>&1
    ;;
  *.ts|*.js|*.json|*.md)
    has npx && npx --no-install prettier --write --ignore-unknown "$f" >/dev/null 2>&1
    ;;
esac

exit 0

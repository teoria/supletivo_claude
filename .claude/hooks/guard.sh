#!/bin/bash
# PreToolUse hook for Edit|Write: block edits to files that must not change.
# Exit 2 stops the edit and sends stderr to Claude, so it can take another route.

INPUT=$(cat)

# Block if jq can't read the input. A missing file_path becomes "" and passes.
FILE=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') || {
  echo "Blocked: can't read hook input" >&2
  exit 2
}

# Normalize Windows separators so the patterns match.
FILE="${FILE//\\//}"

for p in .env package-lock.json .git/; do
  if [[ "$FILE" == *"$p"* ]]; then
    echo "Blocked: $FILE is protected ($p)" >&2
    exit 2
  fi
done

exit 0

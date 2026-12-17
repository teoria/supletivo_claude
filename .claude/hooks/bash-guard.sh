#!/bin/bash
# PreToolUse hook for Bash: deny dangerous commands.
# This one answers with JSON instead of exit 2, to show the other style.
# "deny" holds in every permission mode, even bypassPermissions.

CMD=$(jq -r '.tool_input.command // ""')
LOWER=$(echo "$CMD" | tr '[:upper:]' '[:lower:]')

deny() {
  jq -n --arg reason "$1" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: $reason
    }
  }'
  exit 0
}

case "$LOWER" in
  *"drop table"*)     deny "Dropping tables is not allowed from Claude Code." ;;
  *"--target prod"*)  deny "Production runs only from CI. Use --target dev." ;;
  *"rm -rf /"*)       deny "Refusing to delete from the filesystem root." ;;
esac

exit 0  # no objection: the normal permission flow applies

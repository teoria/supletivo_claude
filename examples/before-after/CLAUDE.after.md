<!-- The same intent, written for current models. -->
# Orders analytics

## Commands
- Build one model: `dbt build --select <model> --target dev`

## Conventions
- Use CTEs, not subqueries. Naming: @docs/naming.md

## Gotchas
- `orders.amount` is in cents; divide by 100 in marts only.

<!--
What moved out:
- "Never run prod" and "never edit .env" became a hook and deny rules (.claude/settings.json).
  Instructions guide; hooks enforce.
- The architecture tour went away: Claude reads the repo.
- "Think hard", "be thorough", "keep going": use the effort setting or a check to pass instead.
- Capitals and "IMPORTANT": current models follow a plain line and over-apply shouted ones.
-->

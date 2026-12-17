---
description: Backfill a dbt model for a date range.
disable-model-invocation: true
argument-hint: [model] [from] [to]
---

Backfill $0 from $1 to $2.

1. Run `dbt build --select $0 --target dev --vars '{"start_date": "$1", "end_date": "$2"}'`.
2. Compare daily row counts before and after for those dates.
3. Show me the diff and stop. Nothing touches prod from this skill.

---
paths:
  - "models/**/*.sql"
---

# dbt model rules

- One model per file, snake_case.
- Every model gets a unique test on its key.
- Reference other models with `{{ ref() }}` and sources with `{{ source() }}`, never by table name.
- See @docs/naming.md

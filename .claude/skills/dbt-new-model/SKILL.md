---
name: dbt-new-model
description: Create a dbt model with tests and docs. Use when adding a new model to the warehouse.
---

1. Ask for the source table and the grain (one row per what?).
2. Write the SQL in models/marts (or models/staging for a raw source), following docs/naming.md.
3. Add the model to models/schema.yml with unique and not_null tests on its key.
4. Run `dbt build --select <model> --target dev`.
5. Report row counts and any test that failed.

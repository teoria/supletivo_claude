# models/

Loaded only when Claude works inside models/.

- Staging models select from sources and rename columns. No joins, no business logic.
- Marts join staging models and hold the business logic.
- Keep one model per file and use CTEs, not subqueries.

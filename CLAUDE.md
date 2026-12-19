# Orders analytics (demo project)

A small dbt project, a sample MCP server and an orders REST API in Node, used in the Claude crash course.
Claude can read the code, so this file only holds what the code doesn't say.

## Commands
- Build one model: `dbt build --select <model> --target dev`
- MCP server tests: `cd mcp-server && uv run python -m unittest -v`
- API tests: `make test`; run the API: `make up` (docker compose) or `make dev` (Node only)
- Format SQL: `sqlfluff fix <file>`; format Python: `ruff format <file>`

## Conventions
- Staging models: `stg_<source>__<entity>`; marts: `fct_` and `dim_` prefixes.
- Every model gets a `unique` and `not_null` test on its key in `schema.yml`.
- Naming details: @docs/naming.md

## Gotchas
- Always use the `dev` target. Production runs only from CI; a hook blocks `--target prod`.
- `orders.amount` is in cents. Divide by 100 in marts, never in staging.
- Don't edit `.env` or `package-lock.json`; a hook blocks it.

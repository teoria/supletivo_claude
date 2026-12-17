# mini-warehouse MCP server

A small, read-only MCP server over a sample orders database (SQLite in memory, no setup).
It shows the three things an MCP server can offer:

| Kind | Name | What it does |
| --- | --- | --- |
| Tool | `list_tables` | Lists the tables |
| Tool | `describe_table` | Shows a table's columns |
| Tool | `run_query` | Runs one read-only `SELECT`, up to 200 rows |
| Resource | `warehouse://glossary` | Business definitions (revenue, open order) |
| Prompt | `weekly_report` | A ready-made request for a weekly sales report |

Built with the official Python SDK (`mcp` 2.x, `MCPServer`). Needs [uv](https://docs.astral.sh/uv/).

## Try it

```bash
cd mcp-server
uv run python -m unittest -v   # tests
uv run client_demo.py          # starts the server over stdio and calls it, like Claude Code does
```

## Use it in Claude Code

This repo's `.mcp.json` already registers it for the project. Open Claude Code in the repo root,
approve the `mini-warehouse` server when asked, then check it with `/mcp`.

To add it yourself instead:

```bash
claude mcp add --transport stdio --scope project mini-warehouse -- uv run --directory mcp-server server.py
```

Things to ask Claude:

- "What tables are in the mini-warehouse?"
- "What was shipped revenue by country in December?"
- `/mcp__mini-warehouse__weekly_report 2026-12-01` (the server's prompt, as a slash command)

## What to notice

- The tool docstrings are the descriptions Claude reads to decide when to call each tool.
- `readOnlyHint` tells the client the tools change nothing.
- Errors are raised as `ToolError`, so Claude reads the reason ("Unknown table", SQLite's own message) and can fix its call. Any other exception reaches Claude only as "Error executing tool".
- `run_query` refuses writes and multiple statements. A real server should also connect with a read-only user.
- Data a tool returns goes into Claude's context, so treat it as untrusted input.

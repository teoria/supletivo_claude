"""mini-warehouse: a small MCP server for the Claude crash course.

It exposes a sample orders database (SQLite, in memory) through:
- tools:     list_tables, describe_table, run_query (read-only SELECT)
- resource:  warehouse://glossary
- prompt:    weekly_report

Run it with:  uv run server.py      (speaks MCP over stdio)
"""

import re
import sqlite3

from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from mcp_types import ToolAnnotations

MAX_ROWS = 200

mcp = MCPServer(
    name="mini-warehouse",
    instructions=(
        "Sample orders warehouse. Amounts are in cents in the orders table. "
        "Call list_tables and describe_table before writing a query."
    ),
)

READ_ONLY = ToolAnnotations(readOnlyHint=True, openWorldHint=False)


def build_db() -> sqlite3.Connection:
    """Create the in-memory sample database."""
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.executescript(
        """
        create table customers (
            customer_id integer primary key,
            name text not null,
            country text not null
        );
        create table orders (
            order_id integer primary key,
            customer_id integer not null references customers(customer_id),
            status text not null,          -- placed, shipped, cancelled
            amount_cents integer not null,
            created_at text not null       -- ISO date
        );
        insert into customers values
            (1, 'Ana Souza', 'BR'), (2, 'Bruno Lima', 'BR'),
            (3, 'Carla Mendes', 'PT'), (4, 'Dan Miller', 'US');
        insert into orders values
            (101, 1, 'shipped',   12990, '2026-12-01'),
            (102, 2, 'placed',     4500, '2026-12-02'),
            (103, 1, 'cancelled',  9900, '2026-12-03'),
            (104, 3, 'shipped',   25000, '2026-12-05'),
            (105, 4, 'shipped',    7800, '2026-12-08'),
            (106, 2, 'shipped',   15200, '2026-12-09'),
            (107, 4, 'placed',     3300, '2026-12-10');
        """
    )
    return db


DB = build_db()

SELECT_ONLY = re.compile(r"^\s*(select|with)\b", re.IGNORECASE)
FORBIDDEN = re.compile(
    r"\b(insert|update|delete|drop|alter|create|attach|pragma|replace)\b", re.IGNORECASE
)


def check_query(sql: str) -> str | None:
    """Return an error message if the query isn't a single read-only SELECT."""
    if not SELECT_ONLY.match(sql):
        return "Only SELECT (or WITH ... SELECT) queries are allowed."
    if FORBIDDEN.search(sql):
        return "The query contains a write or schema keyword."
    if ";" in sql.strip().rstrip(";"):
        return "Send one statement at a time."
    return None


@mcp.tool(annotations=READ_ONLY)
def list_tables() -> list[str]:
    """List the tables in the warehouse."""
    rows = DB.execute(
        "select name from sqlite_master where type = 'table' order by name"
    )
    return [r[0] for r in rows]


@mcp.tool(annotations=READ_ONLY)
def describe_table(table: str) -> list[dict]:
    """Show the columns of a table: name, type and whether it can be null."""
    if table not in list_tables():
        # ToolError sends this message to Claude. Any other exception reaches the
        # client only as "Error executing tool describe_table", with no reason.
        raise ToolError(f"Unknown table: {table}. Call list_tables to see the tables.")
    cols = DB.execute(f"pragma table_info({table})").fetchall()
    return [{"column": c[1], "type": c[2], "nullable": not c[3]} for c in cols]


@mcp.tool(annotations=READ_ONLY)
def run_query(sql: str) -> dict:
    """Run a read-only SQL query (SQLite dialect) and return up to 200 rows."""
    error = check_query(sql)
    if error:
        raise ToolError(error)
    try:
        cur = DB.execute(sql)
    except sqlite3.Error as exc:
        # Pass SQLite's message on (for example "no such column"), so Claude can fix the query.
        raise ToolError(f"SQLite error: {exc}") from exc
    columns = [d[0] for d in cur.description]
    rows = cur.fetchmany(MAX_ROWS + 1)
    return {
        "columns": columns,
        "rows": [list(r) for r in rows[:MAX_ROWS]],
        "truncated": len(rows) > MAX_ROWS,
    }


@mcp.resource("warehouse://glossary", mime_type="text/markdown")
def glossary() -> str:
    """Business definitions for the orders data."""
    return (
        "# Glossary\n"
        "- **Revenue**: sum of amount_cents / 100 for orders with status 'shipped'.\n"
        "- **Open order**: status 'placed'.\n"
        "- **Cancelled orders** never count toward revenue.\n"
    )


@mcp.prompt()
def weekly_report(week_start: str) -> str:
    """Ask for a weekly sales report starting on a date (YYYY-MM-DD)."""
    return (
        f"Using the mini-warehouse tools, write a short sales report for the 7 days "
        f"starting {week_start}: revenue by country, number of shipped and open orders, "
        f"and the biggest order. Follow the definitions in warehouse://glossary."
    )


if __name__ == "__main__":
    mcp.run()  # stdio by default

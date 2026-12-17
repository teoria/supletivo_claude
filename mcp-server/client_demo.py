"""Talk to the server the way Claude Code does: start it over stdio and call it.

Run:  uv run client_demo.py
"""

import asyncio
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

HERE = Path(__file__).parent


async def main() -> None:
    params = StdioServerParameters(
        command="uv", args=["run", str(HERE / "server.py")], cwd=str(HERE)
    )
    async with (
        stdio_client(params) as (read, write),
        ClientSession(read, write) as session,
    ):
        await session.initialize()

        tools = await session.list_tools()
        print("Tools:", [t.name for t in tools.tools])

        result = await session.call_tool(
            "run_query",
            {"sql": "select status, count(*) as n from orders group by status"},
        )
        print("run_query:", result.content[0].text)

        glossary = await session.read_resource("warehouse://glossary")
        print("Glossary:", glossary.contents[0].text.splitlines()[1])


if __name__ == "__main__":
    asyncio.run(main())

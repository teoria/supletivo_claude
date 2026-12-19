# Claude Code crash course: examples

Working examples for the 2-hour Claude crash course for developers and managers:
`CLAUDE.md` files, path-scoped rules, skills, hooks, a subagent and a small MCP server.
The files match what the slides show, so you can open them while we talk.

> 🇧🇷 Versão em português mais abaixo: [Em português](#em-português).

## Quick start

```bash
git clone https://github.com/teoria/supletivo_claude.git
cd supletivo_claude
claude
```

Then try:

- `/memory` and `/context`: see which CLAUDE.md files loaded.
- `/hooks`: see the hooks from `.claude/settings.json`.
- `/mcp`: approve and check the `mini-warehouse` server (needs [uv](https://docs.astral.sh/uv/)).
- "Write release notes for the last commits": the `release-notes` skill triggers by itself.
- `/backfill fct_orders 2026-12-01 2026-12-07`: a skill only you can start.
- "Add a comment to .env": the guard hook blocks it.

### The example REST API

`api/` holds a small orders API in Node, with a `compose.yaml` and a `Makefile` in the root:

```bash
make          # list the targets
make up       # docker compose: build and start the API on http://localhost:3000
make smoke    # call it: health, list orders, create one
make down     # stop it
make test     # the API tests, with Node 22 (no Docker needed)
```

Endpoints and details: [api/README.md](api/README.md).

The hook scripts need `jq`. The lint hook uses `ruff`, `sqlfluff` and `prettier` when they are installed and skips them otherwise.
The dbt files are a small demo; you don't need dbt installed to explore the setup.

## What's where

```
.
├─ CLAUDE.md                     team instructions, loaded every session
├─ CLAUDE.local.md.example       your private notes (copy to CLAUDE.local.md, gitignored)
├─ models/CLAUDE.md              nested: loads only when Claude works in models/
├─ docs/naming.md                imported from CLAUDE.md with @docs/naming.md
├─ .mcp.json                     team MCP servers (the mini-warehouse server)
├─ .claude/
│  ├─ settings.json              permissions, env and hooks: the enforced part
│  ├─ rules/dbt.md               loads only for models/**/*.sql
│  ├─ skills/
│  │  ├─ release-notes/          Claude may start it; injects git log; has template.md
│  │  ├─ backfill/               only you can start it: /backfill model from to
│  │  ├─ dbt-new-model/          a step-by-step procedure with a check at the end
│  │  └─ pr-description/         runs in a forked Explore subagent
│  ├─ agents/sql-reviewer.md     a read-only review subagent
│  └─ hooks/
│     ├─ guard.sh                PreToolUse Edit|Write: block .env, lockfile, .git/ (exit 2)
│     ├─ bash-guard.sh           PreToolUse Bash: deny drop table and --target prod (JSON answer)
│     └─ lint.sh                 PostToolUse Edit|Write: format and lint the edited file
├─ mcp-server/                   mini-warehouse: a runnable MCP server in Python
├─ api/                          orders REST API in Node (Express), with tests and a Dockerfile
├─ compose.yaml                  docker compose: runs the API with a healthcheck
├─ Makefile                      shortcuts: make up, make test, make smoke, make down
├─ docs/*.html                   the course slides (EN and pt-BR), open in a browser
└─ examples/
   ├─ user-level/                ~/.claude/CLAUDE.md and a Notification hook
   ├─ before-after/              a CLAUDE.md with 2024 habits, and the cleaned-up version
   └─ terraform-review/          a Terraform file with planted flaws for a live review demo
```

## Which piece, and when

| Signal | Reach for | Example here |
| --- | --- | --- |
| Claude got it wrong twice | CLAUDE.md or a rule | `CLAUDE.md`, `.claude/rules/dbt.md` |
| You keep typing the same prompt | Skill | `.claude/skills/` |
| You copy data from a browser tab | MCP server | `mcp-server/`, `.mcp.json` |
| A side task floods the context | Subagent | `.claude/agents/sql-reviewer.md` |
| It must happen every time | Hook | `.claude/settings.json`, `.claude/hooks/` |
| A second repo or team wants it | Plugin | package these folders with a `.claude-plugin/plugin.json` |

Instructions guide; hooks enforce. If "never do X" matters, write a hook or a deny rule, not capitals.

## The hooks in `.claude/settings.json`

| Event | Matcher | What it does |
| --- | --- | --- |
| PreToolUse | `Edit\|Write` | `guard.sh` blocks protected files with exit 2; stderr goes to Claude |
| PreToolUse | `Bash` | `bash-guard.sh` answers `permissionDecision: deny`, which holds in every mode |
| PostToolUse | `Edit\|Write` | `lint.sh` formats the file; lint errors exit 2 so Claude fixes them |
| Stop | (all) | an agent hook runs the MCP server's unit tests before Claude finishes |

Agent hooks are experimental. For production, use a command hook that runs the tests and exits 2 on failure.
To turn the Stop hook off during a demo, delete the `Stop` block or run `/hooks`.

Test a hook without Claude:

```bash
echo '{"tool_input":{"file_path":".env"}}' | .claude/hooks/guard.sh; echo "exit $?"
```

## Docs

- CLAUDE.md and rules: https://code.claude.com/docs/en/memory
- Settings: https://code.claude.com/docs/en/settings
- Skills: https://code.claude.com/docs/en/skills
- Hooks: https://code.claude.com/docs/en/hooks-guide
- Subagents: https://code.claude.com/docs/en/sub-agents
- MCP: https://code.claude.com/docs/en/mcp

---

## Em português

Exemplos para o curso rápido de Claude (2 horas, para devs e gestores): arquivos `CLAUDE.md`,
regras por caminho, skills, hooks, um subagente e um servidor MCP pequeno. Os arquivos seguem o que
os slides mostram.

**Para começar:** clone o repositório, entre na pasta e rode `claude`. Depois experimente:

- `/memory` e `/context`: quais CLAUDE.md foram carregados.
- `/hooks`: os hooks do `.claude/settings.json`.
- `/mcp`: aprovar e ver o servidor `mini-warehouse` (precisa do [uv](https://docs.astral.sh/uv/)).
- "Escreva as release notes dos últimos commits": a skill `release-notes` dispara sozinha.
- `/backfill fct_orders 2026-12-01 2026-12-07`: uma skill que só você pode iniciar.
- "Adicione um comentário no .env": o hook `guard.sh` bloqueia.

**API REST de exemplo:** a pasta `api/` tem uma API de pedidos em Node (Express), com `compose.yaml` e
`Makefile` na raiz. `make up` sobe a API com docker compose em http://localhost:3000, `make smoke` chama os
endpoints, `make down` derruba, e `make test` roda os testes só com Node 22. Rode `make` para ver todos os alvos.

**Onde está cada coisa:** veja a árvore acima. Em resumo, `CLAUDE.md` orienta, `.claude/settings.json`
impõe (permissões e hooks), `.claude/skills/` guarda procedimentos, `.mcp.json` conecta sistemas, e
`examples/` traz a configuração pessoal (`~/.claude/`), um antes e depois de um CLAUDE.md com hábitos antigos e, em `terraform-review/`, um Terraform com falhas plantadas para a demo de revisão ao vivo.

**Lembrete:** instruções orientam, hooks garantem. Se "nunca faça X" importa, use um hook ou uma regra de deny,
não letras maiúsculas.

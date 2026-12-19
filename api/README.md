# orders-api

A small REST API in Node (Express 5) over the same sample orders as the mini-warehouse MCP server.
Data lives in memory, so every restart starts from the sample orders again.

## Run it

From the repo root:

```bash
make up       # docker compose: build and start on http://localhost:3000
make smoke    # call /health, list placed orders, create one
make down     # stop it
```

Without Docker (Node 22 or newer):

```bash
make dev      # npm ci, then node --watch on http://localhost:3000
make test     # node:test, no extra packages
```

Use another port with `make up API_PORT=8080` (or `make dev API_PORT=8080`).

## Endpoints

| Method | Path          | What it does                                                                     |
| ------ | ------------- | -------------------------------------------------------------------------------- |
| GET    | `/health`     | `{"status":"ok"}`; docker compose uses it as the healthcheck                     |
| GET    | `/orders`     | All orders; filter with `?status=placed`, `shipped` or `cancelled`               |
| GET    | `/orders/:id` | One order, or 404                                                                |
| POST   | `/orders`     | Body `{"customer": "...", "amount_cents": 1990}`; answers 201 with the new order |
| PATCH  | `/orders/:id` | Body `{"status": "shipped"}`; only a placed order can change (409 otherwise)     |
| DELETE | `/orders/:id` | 204, or 404                                                                      |

Errors come back as `{"error": "..."}` with a 400, 404 or 409.

## What's where

```
api/
├─ src/app.js        routes and validation (createApp, so tests can start it)
├─ src/store.js      in-memory store and the sample orders
├─ src/server.js     listens on PORT and stops cleanly on SIGTERM
├─ test/app.test.js  node:test against a real server on a random port
└─ Dockerfile        node:22-alpine, production dependencies only, runs as the node user
```

`compose.yaml` and the `Makefile` are in the repo root.

## Things to try with Claude Code

- "Add a GET /customers endpoint that lists each customer with their order count, with a test."
- "Make PATCH /orders/:id return 422 instead of 400 for a bad status, and update the tests."
- `make test` runs the tests; the lint hook formats the JS files Claude edits with prettier, if it's installed.

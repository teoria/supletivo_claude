# Shortcuts for the examples in this repo. Run `make` to list them.
.DEFAULT_GOAL := help
.PHONY: help install dev test up watch down logs ps smoke mcp-test test-all clean

API_PORT ?= 3000
API_URL  := http://localhost:$(API_PORT)

help: ## List the targets
	@grep -hE '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'

install: ## Install the API dependencies (npm ci)
	cd api && npm ci

dev: install ## Run the API locally with reload on save (no Docker)
	cd api && PORT=$(API_PORT) npm run dev

test: install ## Run the API tests
	cd api && npm test

up: ## Build and start the API with docker compose (in the background)
	API_PORT=$(API_PORT) docker compose up --build --detach --wait

watch: ## Start with docker compose and sync api/src as you edit
	API_PORT=$(API_PORT) docker compose watch

down: ## Stop and remove the containers
	docker compose down

logs: ## Follow the API logs
	docker compose logs --follow api

ps: ## Show the containers and their health
	docker compose ps

smoke: ## Call the running API: health, list, create
	curl -fsS $(API_URL)/health; echo
	curl -fsS "$(API_URL)/orders?status=placed"; echo
	curl -fsS -X POST $(API_URL)/orders -H 'content-type: application/json' \
	  -d '{"customer":"Eva Rocha","amount_cents":1990}'; echo

mcp-test: ## Run the mini-warehouse MCP server tests
	cd mcp-server && uv run python -m unittest -v

test-all: test mcp-test ## Run every test in the repo

clean: down ## Stop the containers and delete api/node_modules
	rm -rf api/node_modules

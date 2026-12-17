<!-- A CLAUDE.md full of habits from 2024 models. Compare with CLAUDE.after.md. -->
# PROJECT INSTRUCTIONS

IMPORTANT!!! YOU MUST ALWAYS FOLLOW THESE RULES. CRITICAL.

You are an expert senior data engineer with 20 years of experience.
Think step by step. Think hard. Be thorough. Don't be lazy, keep going until it's done.

## Architecture
The project has a models folder. Inside models there is a staging folder and a marts folder.
Staging has stg_shop__orders.sql which selects from the orders source. Marts has fct_orders.sql
which selects from stg_shop__orders... (40 more lines describing files Claude can read itself)

## Rules
- NEVER EVER run dbt against prod!!!
- NEVER edit .env
- ALWAYS use CTEs

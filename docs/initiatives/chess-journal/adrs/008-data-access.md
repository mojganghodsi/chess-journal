# ADR-8: Drizzle with better-sqlite3

- Status: proposed
- Date: 2026-12-29
- Related requirements: NFR-2, BR-7, BR-11, AC-21; invariants I-1 to I-12

## Context

Two processes share one SQLite file. Several rules depend on short, exact transactions and database-enforced uniqueness.

## Decision

Use better-sqlite3 as the driver and Drizzle for typed tables, queries and migrations. Migrations are SQL files, reviewed and run once before the web app and worker start.

## Alternatives and evidence

| Option | For | Against |
| --- | --- | --- |
| **Drizzle 0.45 (proposed)** | Tables defined once in TypeScript; generates SQL migrations; close to SQL | Not yet version 1.0, so updates may break things |
| Kysely 0.29 | Very precise typed SQL | Also before 1.0; tables and migrations are written separately |
| Prisma 8 | Mature, well documented | Own schema language; further from SQL, which the claims and trend queries need |

## Consequences

Pin exact versions. Complex trend queries may be written as plain SQL. better-sqlite3 is a compiled module, so the Docker image must match the server's processor.

## Verification and follow-ups

Early test: web app and worker writing at the same time, and a worker stopped mid-transaction (I-2, I-9). Confirm better-sqlite3 works with Node.js 26 on the server's processor.

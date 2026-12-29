# ADR-1: One server with SQLite

- Status: SQLite on one server accepted by the owner, 2026-12-29; the process split is superseded by [ADR-8](008-journal-on-the-phone.md)
- Date: 2026-12-28
- Related requirements: S1, FR-2, FR-3, NFR-2, FR-15

## Context

One player, but long engine jobs that must run without the phone being open.

## Decision

Run the web app and the worker as two processes on one Linux server, sharing a SQLite database. The job queue is a database table.

## Alternatives and evidence

- Managed hosting plus a managed database: more parts, and the engine still needs a machine.
- Browser-only: cannot import daily while closed.
- The owner's Mac: free, but works only while awake and reachable from the phone.

## Consequences

One backup covers everything. The server is a single point of failure. Growing to many users would need a different database and queue.

## Verification and follow-ups

Server size and cost are unknown until Part B measures analysis time. Provider not chosen.

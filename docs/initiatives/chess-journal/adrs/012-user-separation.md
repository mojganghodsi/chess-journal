# ADR-12: Four safeguards keep users apart in one database

- Status: accepted by the owner, 2026-12-29
- Date: 2026-12-29
- Related requirements: BR-15, AC-14, AC-29, FR-15

## Context

All journals share one SQLite database ([ADR-10](010-central-database-device-copy.md)), and SQLite has no built-in separation between users. One forgotten check could show someone's notes to another person.

## Decision

1. The user is part of every private record's key, and links between records include it, so the database refuses mixed owners.
2. Code reaches private data only through functions tied to one user's journal.
3. Each request carries the session and the user's ID. The server finds the user from the session and refuses if the ID differs. The owner chose sending both.
4. An automatic test with two users tries every route before each release.

## Alternatives and evidence

- Checking the owner in each query only: less work, but one mistake exposes data.
- One database file per user: set aside in ADR-10.
- The user from the session only, without sending an ID: first suggested; the owner preferred both.
- Checked in a throwaway database on 2026-12-29: a note on another user's game was refused.

## Consequences

More to write for each new table and route. Jobs that work across users need their own small door. The operator can still read the database directly.

## Verification and follow-ups

In step 5, try to break in as a second user. Details in [data-design.md](../data-design.md).

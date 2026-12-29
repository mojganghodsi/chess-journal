# ADR-10: One central database, with a copy on the device

- Status: accepted by the owner, 2026-12-29
- Date: 2026-12-29
- Related requirements: S1, S2, FR-15, AC-14, AC-20, AC-21

## Context

About 100 users will share one server, each with a private journal. The app must open and show loaded items offline.

## Decision

All journals live in one central SQLite database on the Coolify server. It is always the official version. The device holds a copy of the signed-in user's data only, cleared at sign-out. How much it holds (loaded items or the whole journal) is chosen with the proposal in step 3.

## Alternatives and evidence

- One database file per user: stronger separation, and one user's backups can be erased or restored alone. Set aside by the owner; it adds many files to update and is not needed for speed at 100 users.
- No copy on the device: does not meet S2.

## Consequences

Privacy between users depends on an owner check in every query. One backup covers everyone, so removed data leaves it through the 7-day clean-up.

## Verification and follow-ups

Test every route as a second user. Test that sign-out clears the device.

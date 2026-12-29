# ADR-11: Separate engine workers, and the whole journal on the phone

- Status: accepted by the owner, 2026-12-29 (proposal C)
- Date: 2026-12-29
- Related requirements: S2, FR-3, FR-15, AC-14, AC-20, NFR-3

## Context

The owner compared three complete solutions in [architecture-proposals.md](../architecture-proposals.md).

## Decision

One journal service owns the central database. Engine workers ask it for games and return results. Each phone keeps a full copy of its signed-in user's journal and syncs it. The server has the final word.

## Alternatives and evidence

- A, one shared server: least to build, but grows only with a bigger machine.
- B, the same server design with only loaded items on the phone: recommended by the agent, because it meets the offline use agreed earlier with less work and risk. The owner chose C; no reason was given.
- C in two stages, with the full copy added later: discussed the same day. The owner decided to have the full copy in the first version.
- Evidence is reasoning on paper. Nothing has been measured.

## Consequences

Much stronger offline use. In return: syncing to build and test, conflicts, old app versions to support, and private notes stored on phones. Replaces the process split in [ADR-1](001-single-server.md); SQLite on one server remains.

## Verification and follow-ups

Details in [sync-design.md](../sync-design.md). Test syncing with interrupted connections in step 5.

# ADR-3: Two passes with fixed node budgets

- Status: proposed
- Date: 2026-12-28
- Related requirements: FR-3, FR-7, BR-1, BR-6, NFR-3

## Context

Results must be repeatable across months, and one game should take under 5 minutes.

## Decision

Use Stockfish 19 with one thread and fixed node counts: a first pass over every position with two candidate moves, then a deeper pass on every chance and every large loss. Chances are chosen without looking at the move played, so finds and misses are treated alike. The best and played moves are scored at the same budget, and engine memory is cleared before each game.

## Alternatives and evidence

- Fixed time: results change with server load.
- Fixed depth: cost varies widely by position.
- One deep pass everywhere: simpler, but spends most effort on quiet positions.

## Consequences

Repeatable results and predictable cost. A mistake missed by the first pass is never examined more deeply.

## Verification and follow-ups

Budgets are not chosen. Part B must measure time and how often the first pass misses mistakes.

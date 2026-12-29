# ADR-5: Keep a local copy of Lichess puzzles

- Status: accepted 2026-12-28
- Date: 2026-12-28
- Related requirements: FR-11, FR-16, AC-11

## Context

Practice is unlimited and must match theme and difficulty.

## Decision

Load a filtered copy of the CC0 Lichess puzzle file into a separate read-only database. Refresh it by hand when wanted, keeping any puzzle already attempted.

## Alternatives and evidence

- Lichess puzzle API: no storage, but adds rate limits and outages during practice.
- Generate puzzles from the player's games only: too few per theme.

## Consequences

No outside calls while practising. Takes disk space; the filtered size is not measured.

## Verification and follow-ups

Test that every tracked theme has puzzles across the rating range. The game-to-puzzle rating conversion still needs calibrating.

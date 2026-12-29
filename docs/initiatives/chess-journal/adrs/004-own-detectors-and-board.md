# ADR-4: Write our own mistake detectors and board

- Status: accepted 2026-12-28
- Date: 2026-12-28
- Related requirements: FR-5, FR-17, NFR-4

## Context

Ready-made options exist, but their licences affect a later public release.

## Decision

Write a small set of detectors (mate, fork, pin, skewer, discovered attack, hanging piece) and our own board component. Do not copy code from the Lichess tagger.

## Alternatives and evidence

- lichess-puzzler tagger: more themes, but AGPL-3.0.
- chessground board: mature, but GPL-3.0-or-later; shipping it to browsers brings source-sharing duties.
- The prototype's small board already handles drag, tap and keyboard in tests.

## Consequences

Fewer themes at first and more code to test. Licence choices stay open. This is not legal advice.

## Verification and follow-ups

Part B tests accuracy against AC-5. Real-phone testing of the board is still needed.

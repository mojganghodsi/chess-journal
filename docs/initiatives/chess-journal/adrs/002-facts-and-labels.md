# ADR-2: Keep engine facts separate from judgements

- Status: accepted 2026-12-28. Changed 2026-12-29: labels for new rules are prepared beside the old ones, then switched in one small save, instead of re-labelling everything in one transaction ([data design](../data-design.md))
- Date: 2026-12-28
- Related requirements: BR-2, BR-5, BR-11, AC-23, FR-13

## Context

Limits such as 10 and 20 points will be tuned. Notes and puzzle history must survive that.

## Decision

Store raw engine results once per analysis profile. Store judgements separately, per rule version. Attach notes and attempts to the game and move. To change rules, pause analysis and re-label all games in one transaction.

## Alternatives and evidence

- Store only final labels: simpler, but every rule change means hours of engine work.
- Compute labels on each view: always current, but slower and harder to audit.

## Consequences

Rule changes are cheap. More data is stored. If a move stops being a mistake, its note stays visible on that move.

## Verification and follow-ups

Test that switching rules leaves notes and attempts unchanged.

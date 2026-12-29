# Specification

Status: DRAFT, round 6, 2026-12-29. PAUSED: architecture was reopened for the tech stack, which this document must then include. Not approved. Nothing may be built from it until the owner approves it.

> **Older than the current architecture.** This draft describes the one-player design. Since then the owner chose a design for several users ([architecture.md](architecture.md)) and changed some rules ([requirements.md](requirements.md), revision 14), such as unlinking, which now asks whether to keep or remove games and offers no export. It must be revised after architecture.

This document ties the approved documents together. Where wording differs, [requirements.md](requirements.md) decides what the app does, then [architecture.md](architecture.md) and [api-contracts.md](api-contracts.md) decide how. A conflict is a defect to report, not to settle in code.

## Objective

Turn a player's Chess.com and Lichess games into a lasting record of what they get wrong, whether it is improving, and what to practise next.

## Scope, non-goals and approved artifact links

**First version:** import, Stockfish analysis, mistake types and phases, strengths, weaknesses, progress, clock insights, optional reasons and notes, puzzles from own mistakes and matching Lichess puzzles, sign-in, export and delete. One player, phone-first web app that can be added to the home screen.

**Not in the first version:** the AI coach and any AI-written text, weekly focus, opening report, thrown-win report, variants, playing games, live-game help, app store release, separately built native apps, payments, public sign-up.

| Document | Holds | Approval |
| --- | --- | --- |
| [requirements.md](requirements.md) | FR, NFR, BR and AC wording | 2026-12-22; revisions to 2026-12-29 |
| [design-decision.md](design-decision.md) | Design A (Tabs) | 2026-12-28 |
| [architecture.md](architecture.md), [api-contracts.md](api-contracts.md), [adrs/](adrs/) | System, definitions, routes, decisions | 2026-12-28 |

The [design A prototype](prototypes/index.html) works with real games but is throwaway: do not reuse its code. It differs from this specification: no sign-in or server, mistakes only in games Lichess has analysed, rough mistake types, trends for all types as mistakes per 100 moves without the two-check rule, no difficult good moves, and only the engine's first choice accepted in own-mistake puzzles.

## Functional requirements and business rules

Full wording is in requirements.md. The rules a builder needs most often:

| Topic | Rule | Source |
| --- | --- | --- |
| Mistake, blunder | Loses 10 to under 20 points of winning chance; 20 or more. A missed checkmate in 3 or fewer is always at least a mistake | BR-1 |
| Mistake type | Missed mate, hanging piece, missed tactic, allowed a tactic or checkmate, lost a pawn, uncategorised | FR-5, RI-5, ER-4 |
| Exact calculation | Winning chance formula, chances, priorities, clocks, days: ER-1 to ER-10 in architecture.md, "Exact rules" | Draft, this phase |
| Phase | Opening, middlegame, endgame; a separate label on every mistake | BR-13, RI-4 |
| Clock labels | Time trouble: under 10% of starting time left. Moved too fast: under 1% of it spent on the move | FR-8, RI-3 |
| Strength | At least 75% of at least 20 chances found; missed tactics and mates only | BR-10, RI-2 |
| Weakness | From labels and themes only; costliest per game first; at least 3 mistakes; shown in Progress only | BR-14, RI-8 |
| Difficult good move | Four checks | FR-4, RI-7 |
| Progress label | 90% range; 20 games per period; at least 10 chances per period, or 10 mistakes across both; checked every 10 games, two checks in a row (ER-5, ER-6) | BR-3, BR-8, RI-6 |
| Practice order | Newest mistakes (10 untried a day), then alternate older mistakes and same-theme puzzles, due repeats first in each; no limit | BR-9 |
| Repeats | Next day after a fail; 3, 7, 21 days after solves in a row. Lichess puzzles only after a fail | FR-12 |
| Difficulty | Easier, My rating level, Harder; 300 points either side; never changes by itself | FR-16, RI-10 |
| Explanations | Fixed sentence plus better line | AC-4, RI-9 |

## Non-functional requirements

Privacy (NFR-1), reliable restart (NFR-2), a 40-move game within 5 minutes (NFR-3; about 25 s at worst on an Apple M3, server not measured), keyboard and colour-independent use (NFR-4), phone-first at 320 to 430 px (NFR-5).

## User flows and failure behavior

| Flow | Steps | Must also handle |
| --- | --- | --- |
| Import | Platform, username, player and game count, confirm, analysis newest first | Unknown user, no games, over 200 games, wrong user, expired preview |
| Review | Game list, board with both players' errors, better move, optional reason or note | Failed or waiting analysis, no mistakes, no moves |
| Practise | Next puzzle, move a piece, result, explanation, next | Wrong move, no matching puzzle, phone offline |
| Progress | Type trends, phase counts, strengths, clock, games behind each | Too few games, games without clocks, re-labelling in progress |
| Account | Linked users, unlink, export, delete, sign out | Unlink during import, delete during backup |

Failure responses: see "Failure behaviour" in architecture.md and "Error semantics" in api-contracts.md.

## Technical architecture and contracts

One small Linux server, managed with Coolify, runs a web app and a worker in TypeScript, sharing a SQLite database, with Stockfish 19 and a read-only puzzle database. Invariants I-1 to I-12 in architecture.md are binding.

## Traceability

| Requirement ID | Acceptance criterion ID | Verification method | Source / approval |
| --- | --- | --- | --- |
| FR-1 | AC-1 | Importer tests with recorded responses; live check on both platforms | Owner |
| FR-2 | AC-2 | Same, plus a 24-hour live run and a repeated import | Owner |
| FR-3 | AC-3 | Inspect stored analysis; import a variant and expect "skipped" | Owner |
| FR-4 | AC-4 | Browser test of replay, marks, 3 costliest first; unit tests of the four good-move checks | Owner |
| FR-5 | AC-5 | Part B: at least 100 hand-labelled mistakes | Owner; 80% is a target |
| FR-6 | AC-6 | Unit tests on ranking and strengths; browser test that each item, strengths included, opens exactly the games counted | Owner |
| FR-7 | AC-7 | Simulated players; count false labels, including after a 200-game first import (ER-5). Part B sample for missed chances | Owner |
| FR-8 | AC-8 | Unit tests at the 10% and 1% limits, with increments, missing clocks and multi-day games | Owner |
| FR-9 | AC-9 | Browser test: finish every flow without a note; add, edit, delete | Owner |
| FR-10 | AC-10 | Browser test: no answer in view before the attempt ends; link to the game | Owner |
| FR-11 | AC-11 | Unit tests on selection, including no matching puzzle | Owner |
| FR-12 | AC-12 | Unit tests with a fake clock | Owner |
| FR-13 | AC-13 | Contract test: one read returns every linked item | Owner |
| FR-14 | AC-20 | Request every route without a session, and after sign-out | Owner |
| FR-15 | AC-21 | Unlink mid-import and mid-analysis; nothing from that user remains; export; delete, then search database and backups | Owner |
| FR-16 | AC-19 | Unit and browser tests: choice survives restart, sign-in and new ratings | Owner |
| FR-17 | AC-24 | Browser tests by drag, tap and keyboard; real phone | Owner |
| FR-18 | AC-26 | Cancel, expire and confirm a preview; compare saved games with the count | Owner |
| BR-1 | AC-3 | Unit tests from engine scores, around 10 and 20 points, for both players (ER-1); a missed mate in 1 while far ahead is a mistake, a missed mate in 4 is not unless it costs 10 points | Owner; 20 is a proposal the owner has seen |
| BR-2 | AC-7 | Mixed-profile data must not enter one trend | Requirements approval |
| BR-3 | AC-7 | Same simulation as FR-7 | Owner |
| BR-4 | AC-9 | Same as FR-9, with note saving delayed and failing | Owner |
| BR-5 | AC-9 | Re-label a game; the reason is unchanged | Requirements approval |
| BR-6 | AC-10 | Unit tests: near-equal moves accepted, unclear positions dropped | Requirements approval |
| BR-7 | AC-2 | Import the same game twice | Requirements approval |
| BR-8 | AC-18 | Add many attempts; progress output is identical | Owner |
| BR-9 | AC-22 | Unit tests on order | Owner |
| BR-10 | AC-6 | Unit tests at 75% and 20 chances | Owner |
| BR-11 | AC-23 | Switch rule version; no game keeps the old one | Requirements approval |
| BR-12 | AC-4 | Opponent errors change no count or trend | Requirements approval |
| BR-13 | AC-23 | Unit tests at moves 10 and 15, early endgames, and no return to an earlier phase | Owner |
| BR-14 | AC-6 | Unit tests on ranking by type and theme | Owner |
| NFR-1 | AC-14 | Check outgoing requests and logs for note text; confirm the backup cannot be read without the key | Requirements approval |
| NFR-2 | AC-15 | Stop the worker mid-game and restart | Requirements approval |
| NFR-3 | AC-16 | Time at least 20 games on the chosen server | Owner; target not measured |
| NFR-4 | AC-17 | Keyboard and screen-reader pass; colour-independence check | Requirements approval |
| NFR-5 | AC-25 | 320, 375 and 430 px, plus a real phone | Owner |

## Constraints and rollout considerations

Suggested order, each step usable or testable on its own:

1. **Prove the risky part (Part B)**, before anything else: type accuracy, analysis time (done on a Mac), share of uncategorised mistakes, and the agreed numbers.
2. Sign-in, database, backup and hosting.
3. Import with confirmation and unlink.
4. Analysis and game review with notes.
5. Practice: own mistakes, repeats, then Lichess puzzles and difficulty.
6. Progress, strengths, weaknesses and clock.
7. Export, delete, full accessibility and real-phone checks.

If Part B misses its marks, stop and return to the owner: fewer, broader types (FR-5) or a lower engine budget.

Before any public release: accounts, platform terms, licence review and proof that a username belongs to the player.

## Unresolved decisions

### Answered by the owner on 2026-12-29

| ID | Decision | Recorded in |
| --- | --- | --- |
| SD-1 | Newest mistakes, then a mix of older mistakes and similar puzzles. Due repeats sit inside the mix (main session's reading) | BR-9, AC-22 |
| SD-2 | 30 days, 3 months or 6 months | AC-7 |
| SD-3 | Ask which piece on promotion | AC-24 |
| SD-4 | Rating from the most-played platform and time control, else 1200. Calibration never moves a chosen level | AC-19 |
| SD-5 | Lichess puzzles repeat only after a fail | AC-12 |
| SD-6 | Rotate through the top three weaknesses | AC-11 |
| SD-7 | A missed checkmate counts as a mistake even when still winning. Limit of 3 moves filled in by the main session. Other missed tactics keep the 10-point rule | BR-1, ER-2 |
| SD-8 | No "Work on next" on Home; weaknesses stay in Progress | BR-14, architecture "Weaknesses" |
| SD-9 | Unlinking removes everything from that user, after a warning and an offer to export | AC-21 |
| SD-10 | No preference; encrypted backup only | AC-14 |
| SD-11 | Two minor pieces each: endgame. Two rooks each: middlegame | BR-13, "Game phases" |
| SD-12 | At most 40% uncategorised in Part B | AC-5 |

### Carried forward

| Item | Blocks |
| --- | --- |
| Part B type accuracy running: waiting for the owner's labels on 100 mistakes. First finding: 52% uncategorised; with the two types the owner then added, 35% (limit 40%) | Building steps 4 to 6 |
| Engine budget proposed: 100,000 then 500,000 nodes (ADR-3) | Confirm with the accuracy test and on the server |
| Coolify chosen. Where it runs and the server's size are unknown | Step 2 |
| Real phone and screen reader not tested | Release |

## Final approval status

Not approved. All questions about what the app does are answered. Waiting for the owner's explicit approval. The items under "Carried forward" do not block approval, but they do block the build steps named there.

## Review record

Round 1 was reviewed on 2026-12-28 by an independent software-architect agent with fresh context, by reading only. It reported 12 findings and one minor point; all were accepted. Technical ones became ER-1 to ER-10 and contract additions; the others became or changed SD-1 to SD-12. The main session checked the missing formula and the two worked examples by calculation. The fixes have not had a second independent review.

# Architecture

> Kept unchanged below as one of the proposals for step 2, at the owner's request on 2026-12-29. It assumes one player. The current work is in [architecture.md](architecture.md).

Status: DRAFT, round 3, 2026-12-28. Updated for design A (Tabs). Inputs: [requirements.md](requirements.md), [design-decision.md](design-decision.md). Contracts: [api-contracts.md](api-contracts.md).

## Context and requirement IDs

One player, a phone-first web app (S1, S2), games from two public APIs (FR-1, FR-2), and an engine that needs minutes of steady CPU per batch (FR-3, NFR-3). The engine work, not user traffic, shapes the system.

Facts used:

- Lichess and Chess.com serve public games without a login (tested 2026-12-22).
- Chess.com monthly archives return an ETag (checked 2026-12-28).
- The Lichess puzzle file is 311 MB compressed and CC0 (checked 2026-12-28).
- Stockfish 19 has Linux builds for x86-64 and ARM (checked 2026-12-28).
- **Not measured:** analysis time, labelling accuracy, server cost.

## Alternatives and selection

| Shape | For | Against |
| --- | --- | --- |
| **A. One small server: web app, worker and SQLite (proposed)** | Few parts, one backup, suits long engine jobs | One machine to maintain; down when it is down |
| B. Managed web host, managed database, separate worker | Scales, less server care | More parts and accounts; the engine still needs its own machine |
| C. Everything in the browser | No server cost | Stops when the page closes, so it fails FR-2 daily import; phone battery and speed |

A is enough for S1. The worker reaches the rest only through the database, so moving to B later means replacing the database layer and job queue, not the chess logic. See [ADR-1](adrs/001-single-server.md).

## System boundaries and data ownership

```mermaid
flowchart LR
  Phone[Phone browser] -->|HTTPS, session cookie| Web[Web app]
  Web --> DB[(Journal database)]
  Web --> PZ[(Puzzle database, read-only)]
  Worker[Worker] --> DB
  Worker -->|UCI| SF[Stockfish 19]
  Worker -->|public games| P[Chess.com and Lichess]
```

| Part | Owns | Must not |
| --- | --- | --- |
| Phone app (NFR-5) | Display, piece movement, unsent note text. Notes save in the background and never block a task (BR-4) | Decide labels, schedules or trends |
| Web app | Sign-in, notes, attempts, settings, reads | Run the engine or download games. It may make one short lookup to check that a username exists |
| Worker | Import, analysis, labels, scheduled checks | Change notes or attempts |
| Chess core (shared code, no I/O) | Rules, judging, categories, practice order, trends | Read the database or network |
| Puzzle database | Filtered copy of Lichess puzzles | Hold any player data |

Language: TypeScript throughout, so the phone, web app and worker share one chess core. chess.js (BSD-2-Clause) supplies the rules.

## How design A maps to the system

| Screen | Reads | Notes |
| --- | --- | --- |
| Home | One summary: mistakes to retry, newest games, top two things to work on | One request, so the first screen does not wait on four |
| Games and review | Game list, one game with both sides' judgements | All positions arrive together, so stepping through moves needs no network |
| Practise | Next puzzle, difficulty | "Practise this" in Progress asks for one category: own mistakes first, then its theme |
| Progress | Trends, frequent mistakes, clock | Each category also opens the games behind it. AC-6 requires this; the design A prototype does not show it yet |
| Account | Import preview, linked users, sign-out, export, delete | A platform that already has a linked user must be unlinked before linking another |

Building design A on this draft exposed three gaps, settled below:

1. **Explanations.** The prototype shows hand-written sentences such as "Taking back at once lets White attack the knight". An engine does not produce these, and AI-written advice is out of scope. See "Explanations" (RI-9).
2. **Difficulty.** The prototype offers "Easier / My rating level / Harder", while round 2 stored only a rating. See "Difficulty" (RI-10).
3. **Practice by category.** Round 2 could ask for a theme but not for own mistakes in one category. Added to the contract.

## Domain model, states and invariants

| Entity | Identity | Notes |
| --- | --- | --- |
| Import preview | preview ID | Player found, fetched games, expiry time. Temporary |
| Linked account | link ID | One active username per platform. A new username gets a new link ID |
| Game | platform + platform game ID | Original PGN, never changed; end time, colour, time class, ratings |
| Analysis | game + analysis profile | Engine facts for every position; never edited |
| Label set | game + analysis + rule version | Judgements and categories; can be rebuilt |
| Reflection | game + move number | Reason and note |
| Puzzle | `own:game:move` or `lichess:id` | |
| Attempt | client-made ID | First move played, result and time; never edited |
| Review schedule | puzzle | Streak and next date |
| Settings | single row | Chosen difficulty level and the puzzle rating it was fixed at, or empty for the default |

**Engine facts and judgements are separate** ([ADR-2](adrs/002-facts-and-labels.md)). Changing a rule re-labels games without running the engine again. Changing the engine or its settings needs a new analysis.

### Game states

| From | Event | To |
| --- | --- | --- |
| (new) | Imported, standard game with moves | Queued |
| (new) | Variant or no moves | Skipped, with reason |
| Queued | Worker takes it; the try is counted now | Analysing (time-limited claim) |
| Analysing | Result saved | Ready |
| Analysing | Worker stops, claim expires | Queued |
| Queued | Three tries already used | Failed, with a retry button; the queue moves on |

### Invariants

| ID | Rule | Covers |
| --- | --- | --- |
| I-1 | One game per platform and platform ID, enforced by the database | BR-7, AC-2 |
| I-2 | An analysis is saved whole in one transaction, or not at all | NFR-2, AC-15 |
| I-3 | Reflections and attempts point to a game and move, never to a label, so re-labelling cannot lose them | BR-5, FR-13 |
| I-4 | One rule version is active. To change it, pause analysis, re-label every game from stored facts in one transaction, then resume | BR-11, AC-23 |
| I-5 | Trends use only games with the active analysis profile and rule version. While games are being redone, the screen says so | BR-2 |
| I-6 | A chance is decided from the position alone, before looking at the move played | FR-7, BR-10 |
| I-7 | Trend code cannot read attempts | BR-8, AC-18 |
| I-8 | Sending the same attempt twice records it once | NFR-2 |
| I-9 | The worker saves a result only if the exact link ID (imports) or the game and its claim (analysis) still exist, checked in the same transaction | AC-21, NFR-2 |
| I-10 | Removing a game also removes its analysis, labels, notes, own-mistake puzzles, attempts and schedules | AC-21 |
| I-11 | The import marker moves only after a complete run, so an interrupted import repeats rather than leaving gaps | NFR-2 |
| I-12 | No game enters the journal, and no analysis starts, before the player confirms the user | FR-18, AC-26 |

## Main flows

### Confirm before importing (FR-18)

1. The web app looks up the username and shows who was found, or a clear error.
2. The worker fetches the period's games into a temporary **preview** and shows a running count. Neither platform offers a direct count for the last 3 months, so the games must be fetched to count them.
3. The player confirms: the preview becomes a linked account with its games, in one step, without downloading again. Or cancels: the preview is deleted.

A preview is not part of the journal: it is never analysed, listed, exported or counted. It is deleted on cancel or after 30 minutes. The count asks for one game beyond the 200 limit, so the app can say "only the newest 200".

Measured on 2026-12-28 with two very active accounts: Lichess took 8 s to count to 201; three Chess.com months took 1 s.

**Wrong player after confirming:** Unlink appears beside the import result and in Account. It works while games are importing or being analysed (I-9), and "Remove games" clears everything from that user (I-10).

### Import (FR-1, FR-2)

- Runs when requested and every 6 hours, leaving several tries inside the 24-hour limit.
- **Chess.com:** one request at a time; read months from the last import onwards; use ETags to skip unchanged ones.
- **Lichess:** ask for games since the last import, with a one-day overlap. That filter uses the start date, so long correspondence games would be missed; a daily sweep of recent correspondence games covers this. *Confirmed 2026-12-28 with one 5-day game: excluded when asking from its midpoint, included from its start.*
- A 429 or outage delays the next try with growing gaps. Existing data stays usable.
- Lichess evaluations are ignored, so every game is judged by the same engine settings.

### Analysis (FR-3, NFR-3)

See [ADR-3](adrs/003-analysis-method.md).

1. **First pass:** every position, at least two best moves, fixed node budget.
2. **Find chances:** run the detectors on the best lines of each of the player's positions, without looking at the move played.
3. **Second pass:** a larger budget and at least four candidate moves for every chance, found or missed, and every position where a move by either side lost about 7 points or more. The move played is always scored at the same budget as the best move.
4. **Judge:** convert scores to winning chance and apply BR-1 to both players. A chance is *found* if the player's move achieves the same gain, even if it is not the engine's first choice.
5. **Categorise** the player's own mistakes. Save everything at once.

Newest game first. One thread per engine process, with engine memory cleared before each game. The analysis profile records the engine build, node budgets, memory size and candidate count. More CPU cores means more games at once, not faster single games.

**Categories (proposed definitions, RI-5).** If several fit, choose the one that explains most of the loss.

| Category | Meaning | Lichess theme |
| --- | --- | --- |
| Missed mate | A forced mate was available and not played | `mate` |
| Missed tactic | A winning tactic was available and not played | The matching theme, such as `fork` |
| Hanging piece | The move left the player's own piece to be taken for free | `hangingPiece`, shown as "Spot free pieces". It trains taking the opponent's loose pieces, not protecting your own (checked 2026-12-28), so own mistakes come first |
| Opening, endgame | None of the above, by game stage (RI-4) | `opening`, `endgame` |
| Uncategorised | None of the above | None |

The Lichess `opening` and `endgame` themes are tactics from those stages, not opening or endgame theory (checked 2026-12-28).

A mistake that allows an opponent's tactic is uncategorised for now, unless it simply loses a piece.

### Practice (FR-10 to FR-12, FR-16)

- The second pass stores every move about as good as the best (within 3 points) for own-mistake puzzles (BR-6). A position with more than three such moves makes no puzzle.
- Lichess puzzles come from a local filtered copy, so there is no request limit or outage during practice ([ADR-5](adrs/005-local-puzzles.md)).
- If a rule change means a move is no longer a mistake, its puzzle leaves the line; its past attempts are kept.
- "Another puzzle" sends the skipped IDs, so the same one is not offered again.
- A wrong first move counts as a fail, even if solved later. A solve before the due date is extra practice and does not advance the schedule; a fail always restarts it.

### Difficulty (FR-16, AC-19)

- **My rating level** is the default. It follows the player's rating.
- **Easier** and **Harder** are 300 puzzle-rating points below and above that level. The resulting number is fixed when chosen, so it never moves by itself, even if the player's rating changes.
- Choosing "My rating level" returns to the default. The 300 points is a proposal, not measured.

### Explanations (AC-4, AC-18)

Each explanation is a fixed sentence filled in by the detector that chose the category, plus the better line. No AI is involved.

| Category | Example |
| --- | --- |
| Missed mate | "Mate in 1 was available: Qxf7." |
| Missed tactic | "Nc7 forks the king and the rook." |
| Hanging piece | "This left your knight on e4 undefended." |
| Opening, endgame, uncategorised | "Better was Nf6. This cost 10 points of winning chance." |

So opening mistakes say what was better, not why. Fuller reasons belong to the later coach. A wrong category would also give a wrong sentence, which raises the importance of AC-5.

### Progress (FR-6, FR-7, BR-3)

- Compares a chosen period with the equal period before it, within one time class.
- Uses resampling of whole games to get a 90% range for the change, because mistakes cluster within games. A label appears only if that range excludes zero and both periods have 20 games.
- The resampling seed is fixed, so a label cannot flicker between visits.
- Labels are not re-checked after every game. They are checked after every 10 new games and must hold at two checks in a row (RI-6).

**Evidence for the checkpoint rule.** Simulated on 2026-12-28: 4,000 runs, 20 against 20 games, 60 further games, 1 mistake per game on average, using a simple normal test instead of resampling.

| True change | Label ever shown, checking after every game | Label ever shown, checkpoint rule |
| --- | --- | --- |
| None | 78% (all false) | 6% (all false) |
| 30% fewer mistakes | 84% | 11% |
| 50% fewer mistakes | 92% | 23% |

The cost is that real improvement is often not labelled with small samples, so counts and the trend line must always be visible. Longer periods should detect more; that has not been simulated for this rule.

### Coach readiness (FR-13)

One internal read returns a mistake with its game, position, category, clock, reason, note and attempts (AC-13). Nothing is sent outside (NFR-1).

## Failure behaviour

| Failure | Player sees | System does |
| --- | --- | --- |
| Platform down or limiting | "Could not reach…", last check time | Retries later |
| Username no longer exists | Message on the account | Stops retrying until changed |
| Engine crash | Game still waiting | Retries, then Failed |
| Phone offline during a puzzle | "Not saved yet" | Resends with the same ID |
| Unlink during import or analysis | Unlinked | Late results are discarded (I-9) |
| Restore from backup | Anything deleted since the backup may return | Setup guide says so; the player must delete it again |
| Server lost | App unavailable | Restore the latest backup, then re-import newer games |

## Security and privacy

- One account created during setup; no sign-up page (FR-14). See [ADR-6](adrs/006-sign-in.md).
- Every route except sign-in needs a session. Sign-out deletes it on the server.
- HTTPS only; state-changing requests check their origin; sign-in attempts are slowed after failures.
- Notes never appear in logs. The only outside services contacted are the two chess platforms and the backup store.
- Outgoing requests use a generic app name with no personal details.
- Nightly encrypted backup, kept 7 days. **Delete journal** stops the worker and any backup, deletes the data, then deletes the backups. It reports success only when all of that is confirmed (AC-21).

## Verification

| Covers | Method |
| --- | --- |
| BR-1, BR-9, BR-10, BR-12, AC-12, AC-19, AC-22 | Unit tests on the chess core |
| AC-1, AC-2 | Importer tests with recorded responses, plus a live check |
| AC-26 | Cancel or let a preview expire; the journal must be unchanged. Confirm; the games saved must match the count shown |
| AC-21 | Unlink mid-import and mid-analysis with "Remove games"; nothing from that user may remain |
| AC-15 | Stop the worker mid-game; expect one complete analysis |
| AC-18 | Add many attempts; trend output must be identical |
| AC-7 | Simulated players with no change over a growing history; count false labels |
| AC-14, AC-20 | Request every route without a session |
| AC-21 | Export, delete, then search the database and backups |
| AC-23 | Switch rule version; no game keeps the old one |
| AC-5, AC-16 | Prototype Part B, then repeat on the chosen server |
| FR-7 | In Part B, run the second pass on a random sample of skipped positions and count chances the first pass missed |
| AC-17, AC-24, AC-25 | Keyboard, 320 px and real-phone checks |

## Requirement impacts for the owner

These need your decision; the design does not settle them silently.

| ID | Issue | Recommendation |
| --- | --- | --- |
| RI-1 | BR-9 puts all recent mistakes before due repeats. In testing, 595 puzzles queued, so repeats and same-theme puzzles might never appear | Up to 10 newest mistakes first, then due repeats, then theme puzzles, then older mistakes. Still no limit |
| RI-2 | BR-10 needs "chances", which exist only for tactics and mates. Openings and endgames could never be a strength | Accept for the first version |
| RI-3 | "Time trouble" and "moved too fast" have no definition | Under 10% of starting time left; under 1% of starting time spent on the move |
| RI-4 | "Opening" and "endgame" have no definition | First 10 moves; and when each side has at most a queen, or a rook and one minor piece |
| RI-5 | Mistake categories were named but never defined | Use the definitions under "Categories" above |
| RI-6 | Re-checking progress after each game shows false changes most of the time | Check every 10 games, require two checks in a row, and at least 10 chances per period (or 10 mistakes across both periods) |
| RI-7 | "Difficult good moves" (FR-4) has no definition | The only good move, not forced, not a simple recapture, and not found by a very small engine search |
| RI-8 | "Weakness" has no definition, and endgame errors per 100 of *all* moves rise just by reaching more endgames | Rank weaknesses by total winning chance lost per game. Count opening and endgame errors per 100 moves in that stage |
| RI-9 | The prototype shows hand-written reasons for each mistake, which the first version cannot produce | Use fixed sentences from the detectors (see "Explanations"); leave fuller reasons to the coach |
| RI-10 | FR-16 does not say how difficulty is chosen | Three levels, as in design A; Easier and Harder are 300 points either side and stay fixed |

## Risks

| Risk | Handling |
| --- | --- |
| Categories may be wrong too often (AC-5) | Part B **before** building progress or theme matching. Fallback: fewer, broader categories |
| Analysis may be too slow on a cheap server | Part B timing; lower the budget and recheck accuracy |
| With 6 categories, each at 90% confidence, about 47% of checks could show at least one false change if nothing changed (1 − 0.9⁶, assuming independence) | RI-6 reduces this; show counts beside every label and re-test with six categories |
| Platforms may change their APIs | Each importer is separate; original PGNs are kept |
| Public release later | Needs accounts, terms review and licence review |

## Review record

An independent critic (software-architect agent, fresh context) reported 12 findings on 2026-12-28. All 12 were accepted, with changes above and in the contracts. The main session re-ran the false-label claim and reproduced it (78% here, 80% in the critic's run). Accuracy and speed remain unmeasured.

Round 3 (2026-12-28) compared the draft with design A. It was done by the main session without a new independent critic, because it added no new component or risk; the gaps it found are listed under "How design A maps to the system".

## ADR references

[1 Single server](adrs/001-single-server.md) · [2 Facts and labels](adrs/002-facts-and-labels.md) · [3 Analysis method](adrs/003-analysis-method.md) · [4 Own detectors and board](adrs/004-own-detectors-and-board.md) · [5 Local puzzles](adrs/005-local-puzzles.md) · [6 Sign-in](adrs/006-sign-in.md)

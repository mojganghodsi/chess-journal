# Architecture (earlier design, for one player)

> The main folder's architecture, kept here when the two folders were combined on 2026-12-29. It was approved on 2026-12-28 and then replaced by [architecture.md](architecture.md), which serves several users. **Still in force:** the agreed chess rules (RI-1 to RI-10, "Game phases", "Weaknesses", "Exact rules"), unless [mistake-categories.md](mistake-categories.md) or [requirements.md](requirements.md) says otherwise. **Replaced since:** the fixed category order (RI-5, ER-4), unlinking that always removes everything and offers an export, deleting backups at once (now within 7 days), the password sign-in, and the smaller engine budget. Its tech stack suggestions are proposals. Its RI-11 to RI-13 are not the same as those in architecture.md.

Status: REOPENED on 2026-12-29 for the tech stack only (round 10, draft; paused while requirements for multiple users are settled). Everything else stays APPROVED by the owner on 2026-12-28 ("Rule OK, move on"), after round 7. "Exact rules" was added during specification and is a DRAFT until the specification is approved. Updated for design A (Tabs), then for the owner's game phases and meaning of weakness. Inputs: [requirements.md](requirements.md), [design-decision.md](design-decision.md). Contracts: [api-contracts.md](api-contracts.md).

## Context and requirement IDs

One player, a phone-first web app (S1, S2), games from two public APIs (FR-1, FR-2), and an engine that needs minutes of steady CPU per batch (FR-3, NFR-3). The engine work, not user traffic, shapes the system.

Facts used:

- Lichess and Chess.com serve public games without a login (tested 2026-12-22).
- Chess.com monthly archives return an ETag (checked 2026-12-28).
- The Lichess puzzle file is 311 MB compressed and CC0 (checked 2026-12-28).
- Stockfish 19 has Linux builds for x86-64 and ARM (checked 2026-12-28).
- Analysis takes a median of 12.5 s per game on an Apple M3 at the proposed budget (Part B, 2026-12-29).
- The app will be hosted with Coolify (owner, 2026-12-29); see [ADR-1](adrs/001-single-server.md).
- **Not measured:** labelling accuracy, analysis time on the server, server cost.

## Alternatives and selection

| Shape | For | Against |
| --- | --- | --- |
| **A. One small server: web app, worker and SQLite (proposed)** | Few parts, one backup, suits long engine jobs | One machine to maintain; down when it is down |
| B. Managed web host, managed database, separate worker | Scales, less server care | More parts and accounts; the engine still needs its own machine |
| C. Everything in the browser | No server cost | Stops when the page closes, so it fails FR-2 daily import; phone battery and speed |

A is enough for S1. The worker reaches the rest only through the database, so moving to B later means replacing the database layer and job queue, not the chess logic. See [ADR-1](adrs/001-single-server.md).

## Tech stack

Constraints from the owner (2026-12-29): keep TypeScript, SQLite and Coolify; a mobile app is needed. Not known: which phone, whether it must be in an app store, and which frameworks the owner has used for screens. The owner does not know server-side Node.js or Bun well, so common, well-documented tools are preferred. Versions and licences below were read from the npm registry and GitHub on 2026-12-29.

### Main choices

| Choice | Options compared | Recommended | Decision and reason | Status | ADR |
| --- | --- | --- | --- | --- | --- |
| Language | None; owner constraint | TypeScript 7.1 | One chess core shared by phone, server and worker | Decided by owner | - |
| Database | None; owner constraint | SQLite | See ADR-1 | Decided by owner | [1](adrs/001-single-server.md) |
| Hosting | None; owner constraint | Coolify, Docker Compose | See ADR-1 | Decided by owner | [1](adrs/001-single-server.md) |
| Kind of mobile app | Installable web app; web app inside a native shell (Capacitor 9.2); native app (Expo 58, React Native 0.89) | Installable web app first | Free, no store, one codebase. A Capacitor shell can be added later; that part is deferred | Decided by owner 2026-12-29 | [7](adrs/007-mobile-and-web-framework.md) |
| Web framework | React 19 with Vite 8; SvelteKit 3; Next.js 16 | React with Vite | Builds plain files, which Capacitor needs; keeps Expo possible later | Proposed | [7](adrs/007-mobile-and-web-framework.md) |
| API server | Hono 5; Elysia 1.4; Fastify 5; the web framework's own server | Hono | Small, typed, separate from the screens, so browser and phone app use the same API. Works on Node.js without an adapter | Decided by owner 2026-12-29 | [7](adrs/007-mobile-and-web-framework.md) |
| Database library | Drizzle 0.45; Kysely 0.29; Prisma 8 | Drizzle with better-sqlite3 13 | Typed tables, reviewable SQL migrations, simple transactions for I-2, I-4 and I-9 | Proposed | [8](adrs/008-data-access.md) |
| Sign-in library | Better Auth 1.7; own password and session code (ADR-6); a hosted sign-in service | Better Auth | Fits several users, and works with Hono, Drizzle and SQLite. Depends on RI-13 | Proposed | [9](adrs/009-multi-user-sign-in.md) |
| Test tools | Vitest 5 with Playwright 1.66; Node's own test runner with Playwright; Jest 30 with Cypress | Vitest with Playwright | Vitest shares Vite's setup; Playwright drives Chromium and WebKit, the engine behind Safari | Proposed | - |

### Smaller choices, to accept or change as one list

| Choice | Recommended | Why | Status |
| --- | --- | --- | --- |
| Runtime | Node.js 26 (long-term support, ends April 2029) | Widely used, longest support available; compared with Bun | Node.js decided by owner 2026-12-29 |
| Packages | pnpm 12, one repository with `core`, `db`, `api`, `worker` and `app` | Chess core stays separate and shared | Proposed |
| Input checks | Zod 4 | One definition for server checks and types | Proposed |
| Screens | React Router 8, TanStack Query 5, plain CSS, own SVG charts | Few parts; design A is simple | Proposed |
| Chess rules and board | chess.js 1.4, own board | Already agreed, ADR-4 | Decided by owner |
| Background jobs | Database table, own small loop | Already agreed, ADR-1; no Redis needed | Decided by owner |
| Password hashing | @node-rs/argon2 2.2, plugged into Better Auth | Argon2id was agreed in ADR-6 | Library proposed |
| Backup | SQLite backup, then restic 0.20 | Encrypts, keeps 7 days, can delete on request (AC-21) | Proposed |
| Code checks | Biome 2.6 | Formatting and checks in one tool | Proposed |
| Logs | pino 10, never logging note text | Structured logs in Coolify | Proposed |

Licences are MIT, Apache-2.0 or BSD-2-Clause for every library named here that was checked. Stockfish is GPL-3.0 and runs only on the server as a separate program, so it is not shipped inside the phone app. This is not legal advice.

**Does not apply:** payments, email, AI services, search, file storage for users, push notifications (no requirement asks for reminders).

### Requirement impact

| ID | Issue | Recommendation |
| --- | --- | --- |
| RI-11 | The approved scope says "a native app stays out of scope" (S2 and "Not in scope"), but the owner now needs a mobile app | **Agreed 2026-12-29:** installable web app first; S2 and AC-25 updated. Store release is deferred |
| RI-12 | ADR-6 uses a browser cookie. Inside Capacitor the app and server have different addresses, and [cookies are unreliable there](https://capacitorjs.com/docs/apis/cookies) | Keep the cookie in the browser. In the phone app, keep the same session as a token in the phone's secure storage. **Not needed now**; only if a Capacitor shell is added |
| RI-13 | **The owner said on 2026-12-29 that there will be multiple users.** The approved scope is one player with one account and no public sign-up (S1, FR-14), and this design has no user on its data | **Agreed 2026-12-29:** refinement reopened for this, with invited users only. See [ADR-9](adrs/009-multi-user-sign-in.md) for what changes |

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
| Home | One summary: mistakes to retry and newest games | One request. No "Work on next" box, unlike the prototype (owner, 2026-12-29); weaknesses are in Progress |
| Games and review | Game list, one game with both sides' judgements | All positions arrive together, so stepping through moves needs no network |
| Practise | Next puzzle, difficulty | "Practise this" in Progress asks for one category or one phase: own mistakes first, then its theme |
| Progress | Trends per category, mistakes per phase, frequent mistakes, clock | Each category and phase also opens the games behind it. AC-6 requires this; the design A prototype does not show it yet |
| Account | Import preview, linked users, sign-out, export, delete | A platform that already has a linked user must be unlinked before linking another |

Building design A on this draft exposed three gaps, settled below:

1. **Explanations.** The prototype shows hand-written sentences such as "Taking back at once lets White attack the knight". An engine does not produce these, and AI-written advice is out of scope. See "Explanations" (RI-9).
2. **Difficulty.** The prototype offers "Easier / My rating level / Harder", while round 2 stored only a rating. See "Difficulty" (RI-10).
3. **Practice by category.** Round 2 could ask for a theme but not for own mistakes in one category. Added to the contract, and later by phase too.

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

**Wrong player after confirming:** Unlink appears beside the import result and in Account. It works while games are importing or being analysed (I-9), and always removes everything from that user (I-10), after a warning with the number of games and an offer to export. Lichess puzzle results stay.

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
3. **Second pass:** a larger budget and at least four candidate moves for every chance, found or missed, every position with one clearly best move (ER-10), and every position where a move by either side lost about 7 points or more. The move played is always scored at the same budget as the best move.
4. **Judge:** convert scores to winning chance and apply BR-1 to both players. Found or missed follows ER-2, so a move need not be the engine's first choice.
5. **Label** the player's own mistakes with a category, a theme where known, a phase and any clock label. Save everything at once.

Newest game first. One thread per engine process, with engine memory cleared before each game. The analysis profile records the engine build, node budgets, memory size and candidate count. More CPU cores means more games at once, not faster single games.

**Categories (RI-5).** If several fit, take the first in this order: missed mate, hanging piece, missed tactic, allowed a tactic or checkmate, lost a pawn (see ER-4).

| Category | Meaning | Lichess theme |
| --- | --- | --- |
| Missed mate | A forced mate was available and not played | `mate` |
| Missed tactic | A winning tactic was available and not played | The matching theme, such as `fork` |
| Hanging piece | The move left the player's own piece to be taken for free | `hangingPiece`, shown as "Spot free pieces". It trains taking the opponent's loose pieces, not protecting your own (checked 2026-12-28), so own mistakes come first |
| Allowed a tactic or checkmate | After the move, the opponent can force mate, or win at least 2 points of material by a tactic (pawn 1, knight or bishop 3, rook 5, queen 9) | The opponent's tactic, such as `fork`, or `mate`. These train seeing the pattern, not defending against it |
| Lost a pawn | The move let a pawn be taken for nothing | The theme of its phase |
| Uncategorised | None of the above | The theme of its phase |

Opening, middlegame and endgame are phases, not categories (owner, 2026-12-28); see "Game phases". The Lichess `opening` and `endgame` themes are tactics from those phases, not opening or endgame theory (checked 2026-12-28).

The last two types were added by the owner on 2026-12-29, after the first test left 52% uncategorised.

### Exact rules (draft, added during specification)

These remove double meanings that an independent reviewer found. They complete the agreed definitions and do not change them. Every number belongs to the rule version (BR-11) and may be tuned in Part B.

| ID | Rule | Completes |
| --- | --- | --- |
| ER-1 | Winning chance = 100 / (1 + e^(−0.00368208 × score)), with the score in centipawns limited to ±1000 and a forced mate counted as ±1000. From an equal position, 10 points is a little over one pawn | BR-1 |
| ER-2 | A **chance** exists when a detector finds a mate or tactic in the best line and the best move is at least 10 points better than the best candidate move without it. It is **found** if the move played loses under 10 points, otherwise **missed**. **Mates are stricter:** a forced mate in 3 or fewer is always a chance, found only if the move played keeps a forced mate (any length). So every missed chance is also a mistake | BR-1, BR-10, FR-7 |
| ER-3 | A chance with both a mate and a tactic counts once, as a mate | FR-7 |
| ER-4 | Type priority: missed mate, hanging piece, missed tactic, allowed a tactic or checkmate, lost a pawn, uncategorised | RI-5 |
| ER-5 | Progress checks are calculated from game history, not from import time. Within one time class, games are ordered by end time and a check falls at every 10th game. The label comes from the last two checks for the chosen period and is dated. Nothing is recalculated while games are waiting for analysis. Unlinking or a new rule version recalculates all checks | RI-6 |
| ER-6 | A label needs 20 games in each period and at least 10 chances in each, or 10 mistakes across both. Otherwise it is "not enough games" or "not enough chances" | RI-6, AC-7 |
| ER-7 | Clock labels use the time left before the move. Time spent = clock before − clock after + increment. "Moved too fast" is left out when 1% of the starting time is shorter than the clock's recorded precision | RI-3 |
| ER-8 | A puzzle is solved when every required move is right the first time. Any wrong move, or asking for the answer, is a fail. Skipping records nothing | FR-12 |
| ER-9 | Review days are calendar days in the player's time zone | FR-12 |
| ER-10 | The 1,000-node search for "difficult good move" is stored as an engine fact and is part of the analysis profile. Positions where the first pass shows the two best moves about 10 points apart also get the second pass | RI-7 |

### Game phases (BR-13)

The owner's definitions, with exact limits so the app can decide (RI-4, agreed 2026-12-28):

| Phase | Owner's definition | How the app decides |
| --- | --- | --- |
| Opening | The beginning, usually the first 10 to 15 moves by each player | Moves 1 to 10 always; then until most pieces are developed, but never past move 15 |
| Middlegame | After most pieces are developed | From the end of the opening until the endgame |
| Endgame | Relatively few pieces remain | Each side has at most a queen, or a rook and one minor piece, besides king and pawns. Two minor pieces each is an endgame; two rooks each, or a queen with any other piece, is a middlegame. This wins over the opening rule |

"Most pieces developed" means each side has at least three of its four knights and bishops off their starting squares, counting captured ones. A game never goes back to an earlier phase.

Phase is a label on **every** mistake, beside its category: a missed fork on move 24 is "missed tactic, fork, middlegame". A mistake that fits no category is "uncategorised" but still shows its phase.

### Weaknesses (FR-6, BR-14)

- A weakness is a category, or a theme inside it, ranked by winning chance lost per game (RI-8). The theme is listed where known, otherwise the category, never both. It needs at least 3 mistakes; "uncategorised" and current strengths are never listed. Phase and clock labels show where it happens, such as "Missed forks, mostly in the middlegame".
- It is counting, not interpretation: the app says what goes wrong and how often, never why.
- Each phase shows the player's mistakes per 100 moves in that phase, for both periods, but no improving or worsening label. FR-7 asks for those labels per category, and more labels mean more false changes.
- Later, the AI coach interprets the analyses. It reads the stored facts, labels and notes through "Coach readiness" below and never changes them.

### Practice (FR-10 to FR-12, FR-16)

- The second pass stores every move about as good as the best (within 3 points) for own-mistake puzzles (BR-6). A position with more than three such moves makes no puzzle. For a missed checkmate, only moves that keep a forced mate in 3 or fewer are accepted.
- Lichess puzzles come from a local filtered copy, so there is no request limit or outage during practice ([ADR-5](adrs/005-local-puzzles.md)).
- If a rule change means a move is no longer a mistake, its puzzle leaves the line; its past attempts are kept.
- "Another puzzle" sends the skipped IDs, so the same one is not offered again.
- A wrong first move counts as a fail, even if solved later. A solve before the due date is extra practice and does not advance the schedule; a fail always restarts it.

**Order (BR-9, owner 2026-12-29).** First the newest untried mistakes, up to 10 a day; a newly analysed game's mistakes always count as first, even past the 10. Then a mix: one older mistake, one same-theme puzzle, and so on. In each half, due repeats come first. If one half is empty, the other continues.

**Theme choice.** Same-theme puzzles rotate through the player's top three weaknesses. With no known theme, use the phase. A Lichess puzzle repeats only after a fail; one solved at the first attempt does not return.

### Difficulty (FR-16, AC-19)

- **My rating level** is the default. It follows the player's rating from the platform and time control with the most games in the last 3 months, or 1200 without one.
- **Easier** and **Harder** are 300 puzzle-rating points below and above that level. The resulting number is fixed when chosen, so it never moves by itself, even if the player's rating changes.
- Choosing "My rating level" returns to the default. The 300 points is agreed but untested.

### Explanations (AC-4, AC-18)

Each explanation is a fixed sentence filled in by the detector that chose the category, plus the better line. No AI is involved.

| Category | Example |
| --- | --- |
| Missed mate | "Mate in 1 was available: Qxf7." |
| Missed tactic | "Nc7 forks the king and the rook." |
| Hanging piece | "This left your knight on e4 undefended." |
| Allowed a tactic or checkmate | "This let White play Nc7, which forks your king and rook." |
| Lost a pawn | "This left your pawn on e5 undefended." |
| Uncategorised | "Better was Nf6. This cost 10 points of winning chance." |

So uncategorised mistakes, probably including many in the opening, say what was better, not why. Fuller reasons belong to the later coach. A wrong category would also give a wrong sentence, which raises the importance of AC-5.

### Progress (FR-6, FR-7, BR-3)

- Compares 30 days (default), 3 months or 6 months with the equal period before it, within one time class.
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

One internal read returns a mistake with its game, position, category, theme, phase, clock, reason, note and attempts (AC-13). Nothing is sent outside (NFR-1).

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
| BR-1, BR-9, BR-10, BR-12, BR-13, BR-14, AC-12, AC-19, AC-22 | Unit tests on the chess core |
| AC-1, AC-2 | Importer tests with recorded responses, plus a live check |
| AC-26 | Cancel or let a preview expire; the journal must be unchanged. Confirm; the games saved must match the count shown |
| AC-21 | Unlink mid-import and mid-analysis; nothing from that user may remain |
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

**Agreed by the owner on 2026-12-28:** all ten, with RI-5 as the owner corrected it. The numbers are untested and may be tuned in Part B. RI-1 was replaced on 2026-12-29 by the order under "Practice".

| ID | Issue | Recommendation |
| --- | --- | --- |
| RI-1 | BR-9 puts all recent mistakes before due repeats. In testing, 595 puzzles queued, so repeats and same-theme puzzles might never appear | Up to 10 newest mistakes first, then due repeats, then theme puzzles, then older mistakes. Still no limit |
| RI-2 | BR-10 needs "chances", which exist only for tactics and mates. The other types have none, and phases are not categories, so none of these could be a strength | Accept for the first version |
| RI-3 | "Time trouble" and "moved too fast" have no definition | Under 10% of starting time left; under 1% of starting time spent on the move |
| RI-4 | **Meaning settled by the owner** (BR-13). Only the exact limits are open | The "How the app decides" column under "Game phases" |
| RI-5 | Mistake categories were named but never defined | Use the definitions under "Categories" above |
| RI-6 | Re-checking progress after each game shows false changes most of the time | Check every 10 games, require two checks in a row, and at least 10 chances per period (or 10 mistakes across both periods) |
| RI-7 | "Difficult good moves" (FR-4) has no definition | All four must hold: (1) the player played the best move, and every other legal move loses at least 10 points of winning chance; (2) there were at least two legal moves; (3) it does not take back a piece on the square where the opponent just captured; (4) a 1,000-node engine search prefers a different move. The numbers are proposals, untested |
| RI-8 | **Basis settled by the owner:** labels and themes (BR-14). The ranking is open, and endgame errors per 100 of *all* moves rise just by reaching more endgames | Rank weaknesses by total winning chance lost per game. Count phase errors per 100 moves in that phase |
| RI-9 | The prototype shows hand-written reasons for each mistake, which the first version cannot produce | Use fixed sentences from the detectors (see "Explanations"); leave fuller reasons to the coach |
| RI-10 | FR-16 does not say how difficulty is chosen | Three levels, as in design A; Easier and Harder are 300 points either side and stay fixed |

## Risks

| Risk | Handling |
| --- | --- |
| Many mistakes may be uncategorised, now that phases are not a fallback | First test: 52%, so two types were added; now 35% on the same games. Measure again on new games |
| Categories may be wrong too often (AC-5) | Part B **before** building progress or theme matching. Fallback: fewer, broader categories |
| Analysis may be too slow on a cheap server | Less likely: this Mac was over 10 times faster than the target. Repeat on the server; lower the budget and recheck accuracy |
| With 6 categories, each at 90% confidence, about 47% of checks could show at least one false change if nothing changed (1 − 0.9⁶, assuming independence) | RI-6 reduces this; show counts beside every label and re-test with six categories |
| Platforms may change their APIs | Each importer is separate; original PGNs are kept |
| Public release later | Needs accounts, terms review and licence review |

## Review record

An independent critic (software-architect agent, fresh context) reported 12 findings on 2026-12-28. All 12 were accepted, with changes above and in the contracts. The main session re-ran the false-label claim and reproduced it (78% here, 80% in the critic's run). Accuracy and speed remain unmeasured.

Round 3 (2026-12-28) compared the draft with design A. It was done by the main session without a new independent critic, because it added no new component or risk; the gaps it found are listed under "How design A maps to the system".

Round 4 (2026-12-28) added the owner's phases and weakness basis. No independent critic: it is a contained change to labels. The phase limits are untested.

Round 5 (2026-12-28) removed opening and endgame as categories after the owner's correction.

Round 6 (2026-12-28) replaced the vague wording of RI-7 with four checks, after the owner questioned it.

Round 7 (2026-12-28) recorded the owner's agreement to the other nine; RI-7 was agreed afterwards, when the owner moved on.

Round 8 (2026-12-29) reopened the document for the tech stack only. Compared by the main session. No specialist agent, Arena or independent critic was used: the choices follow from the owner's constraints and can be compared on paper. Nothing was installed or tried.

Round 9 (2026-12-29) recorded the owner's choice of Node.js with Hono and of an installable web app first.

Round 10 (2026-12-29) added the sign-in library and RI-13. The multi-user change is **not** worked into the rest of this document yet.

## ADR references

[1 Single server](adrs/001-single-server.md) · [2 Facts and labels](adrs/002-facts-and-labels.md) · [3 Analysis method](adrs/003-analysis-method.md) · [4 Own detectors and board](adrs/004-own-detectors-and-board.md) · [5 Local puzzles](adrs/005-local-puzzles.md) · [6 Sign-in](adrs/006-sign-in.md) · [7 Mobile and web framework](adrs/007-mobile-and-web-framework.md) (partly accepted) · [8 Data access](adrs/008-data-access.md) (proposed) · [9 Sign-in for several users](adrs/009-multi-user-sign-in.md) (proposed)

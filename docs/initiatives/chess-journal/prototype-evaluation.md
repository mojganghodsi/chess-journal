# Prototype evaluation

Status: **Round 6 (design A with real games) built 2026-12-29, awaiting owner feedback; see the end.** The prototypes tested in earlier rounds were deleted on 2026-12-29 and are in git history at `dfb23ac`. Parts A (account and import) and C (review board and practice line) built and tested 2026-12-22, awaiting owner feedback. Part B (categories and speed, H1 and H2) not run.

## Decision and hypothesis

Decide whether mistake categories are reliable enough to build progress tracking and puzzles on.

- **H1:** Rules applied to Stockfish output label at least 80% of categorised mistakes correctly (AC-5).
- **H2:** A 40-move game can be analysed within 5 minutes (NFR-3).

- **H3 (Part A, added at the owner's request):** Choosing a platform and entering a username is enough to fetch a player's recent games as PGN, without a password.

## Part A: account and import

Artifact: `prototype/index.html`, disposable. Covers FR-1, FR-2 (on demand only), FR-14 and FR-15. Built and tested by the main session; the specialist engineer and Arena were not used because there is one simple candidate.

Tested in the built-in browser with two public accounts:

| Check | Observation |
| --- | --- |
| Lichess fetch | 200 games in 8.0 s |
| Chess.com fetch | 200 games in 0.3 s |
| PGN kept | Present for all 400 games |
| Fetch again | 0 duplicates on both platforms |
| Unknown username | Clear message on both; nothing saved |
| Offline and rate limit (simulated) | Clear messages |
| Unlink | "Keep games" and "Remove games" both behaved correctly |
| Export | PGN file held 400 games; JSON included empty places for mistakes, notes and puzzle attempts |
| Delete | Warns first; cancel keeps data; confirm removes everything |
| Sign-out | Journal content hidden |
| Phone width (375 px) | No sideways scrolling |

**H3 result:** supported for these two accounts.

Limits: sign-in is simulated and protects nothing. Data lives only in the browser. There is no daily automatic fetch, analysis or puzzle yet. No keyboard-only or screen-reader test was done, and no real user has tried it.

Findings for architecture:

- "Check for new games" refetches the full 3 months. Lichess took 8 s again, so fetch only games since the last import.
- 18 of the 400 games were variants, which must be skipped (AC-3).
- 10 of the 200 Lichess games had a result but no moves. They should be kept but not analysed, and left out of trend game counts (AC-3, AC-7).

## Part C: review board and practice line

**Question:** can a player go from a finished game to seeing, understanding and practising their mistakes without getting lost?

**H4:** real analysed games can drive the whole flow: pick a game, step through marked mistakes, add an optional note, then retry the newest mistakes first. *Usability can only be judged by the owner trying it.*

Artifact: same prototype, with `review.js` and `chess.js`. Covers parts of FR-4, FR-9, FR-10 and FR-12, plus BR-1, BR-9 and BR-12. Uses evaluations that Lichess already holds, with our own 10 and 20-point limits applied.

| Check | Observation |
| --- | --- |
| Chess rules | 4 standard move-count positions matched; final positions matched in 289 of 289 real Chess.com games (11 variants skipped) |
| Real games replayed | 574 of 574 standard games with moves, from three public accounts and one sample |
| Analysed games available | 14 for one Lichess account, 129 for another, 0 for Chess.com |
| Mistake list | 3 costliest first, all others available, opponent's listed separately |
| Practice order | 595 own mistakes queued, newest game first |
| Wrong, right, illegal and typed moves | Each gave the expected response |
| Repeats | Failed: 1 day. First solve: 3 days. The 7 and 21-day steps were not tested |
| Optional reason and note | Saved and shown again; never required |
| Arrow keys in review; 375 px width | Worked; no sideways scrolling |

Limits:

- Chess.com games replay, but show no mistakes until our own engine runs.
- Only the engine's first choice is accepted in puzzles. An equally good move is rejected, so BR-6 is not met here.
- Not shown: mistake categories, good moves found, clock insights, progress, same-theme Lichess puzzles, difficulty setting.
- 15 errors had no better move supplied by Lichess, so they cannot become puzzles.
- No independent reviewer, screen-reader test or real user yet.

Finding: 595 mistakes from two accounts is far more than anyone will finish. Newest-first order matters, and older mistakes may need a cut-off or a "costliest only" choice.

## Round 2: owner feedback, 2026-12-22

The owner asked for a phone-first layout, moving pieces on the board instead of typing, and import showing only a count.

Changes: four bottom tabs (Home, Games, Practise, Account), full-width board, a "Next mistake" button, drag or tap with legal squares shown, typed moves removed, and the game list moved out of import.

| Check | Observation |
| --- | --- |
| Import | Running count, then "200 games found"; no list on Home |
| Tap to move, drag to move | Both worked with emulated mouse input at 375 px |
| Drag onto own piece | Piece returned, with a message |
| Keyboard on the board | Worked, and focus stayed on the chosen square |
| 320 px width | No sideways scrolling on any of the five screens |
| 1200 px width | Board and mistakes sit side by side |

Not tested: a real phone, real finger touch, or a screen reader. Pawn promotion does not ask which piece to choose.

## Rubric and success criteria

| Test | Pass | If it fails |
| --- | --- | --- |
| H1: 100 hand-labelled mistakes | At least 80% correct, with the "uncategorised" share reported | Use fewer, broader categories and reopen FR-5 |
| H2: at least 20 games | Within 5 minutes per game on this Mac | Lower the node budget and recheck H1 |

This Mac's timing is only an estimate; AC-16 must be repeated on the chosen server.

## Method

1. Pull recent PGNs, using a username the owner enters or PGNs exported from the Part A prototype.
2. Analyse with a fast pass, then a deeper pass on suspected mistakes.
3. Assign categories by rule.
4. Hide the assigned category and have a person label the sample. The owner's labels are preferred; labels from the main session would not be independent.
5. Compare, and record timings and failures.

## Candidate paths and environment

For Part B: one candidate, in its own folder beside `prototype/`. Disposable code. Arena skipped: this is a feasibility test, not a choice between designs.

The review, reflect and practise flow (prototype question 3) will be tested after H1, because categories shape the screens.

## Judge/independence status

No independent judge arranged.

## Verification result

Parts A and C: checks above passed, within the stated limits. Part B: not run.

## Round 3: frame (step 1 of 4, agreed 2026-12-28: "Build the three")

**Screens, the same in every design, at phone size:**

1. Import: enter username, see who was found and how many games, confirm, unlink (FR-1, FR-15, FR-18)
2. Home: what the player sees on opening the app
3. Game review: board, both players' mistakes, optional note (FR-4, FR-9)
4. Practice: puzzles from own mistakes and the same theme, with difficulty (FR-10, FR-11, FR-16, FR-17)
5. Progress: strengths, weaknesses, frequent mistakes, clock insights (FR-6, FR-7, FR-8)

Sign-in, export and delete stay as already tested and are not redesigned.

**What matters most when comparing, in order:**

1. How quickly the player gets from opening the app to working on a recent mistake
2. How clearly the player sees what to improve and whether they are improving
3. How comfortable it is on a phone, one-handed
4. How easy it is to go from a weakness to its games and puzzles

**Fixed in every design:** phone first; pieces moved on the board; import shows a count, not a list; no puzzle limit; notes optional.

**Proposed starting point:** the existing design is one of the three, plus two new ones.

**Sample data:** the same made-up games, labels and progress figures in all three, marked as sample data. No engine has run, so they say nothing about accuracy.

## Round 4: three designs (step 2 of 4, Explore, built 2026-12-28, awaiting owner)

Comparison page: `prototypes/index.html`. Built by the main session; Arena and specialist agents not used.

| Design | Idea | Strength | Weakness | Taps from opening to a puzzle |
| --- | --- | --- | --- | --- |
| A. Tabs | Four bottom tabs; the earlier design, refined | Everything has a fixed place | Starts on a summary; a weakness and its games sit in different tabs | 1 |
| B. One at a time | Opens on the newest mistake; one thing per screen | Fastest start; main buttons under the thumb | Games and progress are behind a menu; topics are hard to compare | 0 |
| C. Topics | Opens on what to work on; each topic holds trend, mistakes and puzzles | Weakness leads straight to positions and puzzles | Less natural for looking at today's game; depends most on category accuracy (H1, untested) | 1 |

Checked in the built-in browser, by the main session only:

| Check | Observation |
| --- | --- |
| 32 screens at 320, 375 and 430 px (96 loads) | No sideways scrolling, no non-board button under 40 px high, no console errors |
| Sample moves | Every game move and all 35 accepted answers are legal; mates are real mates |
| Practice order | Own mistakes newest game first, then theme puzzles without end, in all three |
| Moving pieces | Drag and tap tested in B with an emulated mouse; the same board code is used in A and C |
| Difficulty | Choice kept after reload in all three |
| Import | Count shown, nothing linked before "Yes", unknown player message, unlink during import with remove, in all three. "Keep games" checked in C |

Fixed during testing: a stray "null" above the game review in A; an outdated linked-user list after an import step.

Limits: made-up games, labels, losses and figures; no engine and no real import. Unlinking the last user empties the journal, but removing one user does not remove that user's sample games. Not tested on a real phone, with touch or with a screen reader. Nobody but the main session has tried them. Export, delete and sign-in are not repeated here.

## Part B, speed (H2), run 2026-12-29

**Result: passes on this Mac, far inside the 5-minute target. The server is still unmeasured.**

Stockfish 19 (official macOS build, SHA-256 matched the release), one thread, 64 MB memory, Apple M3. 20 recent public blitz and rapid games of one very active Lichess player, not the owner's. 1,431 positions. Code: [prototypes/experiments/speed/speed.js](prototypes/experiments/speed/speed.js).

| Budget (first pass, second pass) | Median per game | Slowest game | Slowest, scaled to 40 moves |
| --- | --- | --- | --- |
| 50,000 and 250,000 nodes | 5.7 s | 10.3 s | 10.5 s |
| 100,000 and 500,000 nodes | 12.5 s | 21.6 s | 24.8 s |

Compared with a 2,000,000-node check of every position in 10 of the games, which found 48 moves losing at least 10 points:

| Budget | Also found | Clear cases (13 points or more) | Clearly false (under 7 in the check) |
| --- | --- | --- | --- |
| 50,000 and 250,000 | 46 of 48 | 38 of 38 | 0 |
| 100,000 and 500,000 | 45 of 48 | 38 of 38 | 0 |

The few differences are near the 10-point limit. Repeating a run at a small budget gave identical results.

Limits: four engine processes ran at once during timing, so one alone may be faster. No type detectors yet, so their time and any extra second passes are not included. One player's games only. The reference is the same engine with more time, not the truth.

## Part B, types (H1), started 2026-12-29, waiting for the owner's labels

The owner's 60 newest Lichess blitz and rapid games with at least 20 half-moves (185 games exist): 1,664 own moves, 259 mistakes, budget 100,000 and 500,000 nodes. Rough detectors, never checked against labels yet. Code: [prototypes/experiments/types/](prototypes/experiments/types/).

| Type | Mistakes | Share |
| --- | --- | --- |
| Missed mate | 11 | 4% |
| Hanging piece | 64 | 25% |
| Missed tactic | 49 | 19% |
| Uncategorised | 135 | 52% |

**Finding: 52% uncategorised is above the agreed 40% limit (AC-5), so types should be added.** The owner added both types below on 2026-12-29. Of the 135, the opponent then won something by a tactic or mate in 32, and a pawn was lost for nothing in 13. Two extra types, "allowed a tactic or checkmate" and "lost a pawn", would lower the share to 90 of 259 (35%). About half of the remaining 90 are in the first 10 moves.

**Labelling:** a random 100 of the 259, from 42 games, shown without the detector's answer. The page includes the two possible new types, so the labels stay usable either way. The order is random, so a smaller number of labels is still a fair sample, but less precise. AC-5 needs at least 100. Because uncategorised is reported separately, fewer than 100 of these labels will count towards the 80%.

## Round 6: design A with real games (step 4 of 4, Deepen, built 2026-12-29, awaiting owner)

**Question:** does the whole flow work with a player's own games: import, find a mistake, understand it, practise it, see what keeps going wrong? Only the owner can judge usefulness.

Artifact: [prototypes/index.html](prototypes/index.html), online at https://mojganghodsi.github.io/chess-journal/. Built and tested by the main session; no specialist agent or independent reviewer used. It runs only in the browser.

Tested in the built-in browser with public accounts (maia1, thibault, Hikaru), not the owner's:

| Check | Observation |
| --- | --- |
| Lichess lookup and count | 200 games in 8.4 s, 116 already analysed |
| Chess.com lookup and count | 200 games in under 1 s |
| Replay | 399 of 399 playable games read without error, judged in under 0.3 s |
| Unknown username on both, invalid name, offline | Clear messages; nothing saved, existing games kept |
| Confirm before import (FR-18) | Nothing saved until confirmed; "No, change username" leaves the journal unchanged |
| Check for new games | 0 duplicates in 400 games |
| Unlink | 200 games, their notes and results removed; the other user's games kept |
| Practice | Wrong, right, second try and "Show answer" behave as expected; after 10 new mistakes, older mistakes and Lichess puzzles alternate |
| Lichess puzzles | Starting position correct in 15 of 15; a 3-move puzzle solved by dragging |
| Promotion | Asks for the piece; cancelling returns to the puzzle |
| 320 px | No sideways scrolling on any screen; light and dark checked |

Found and fixed: longer puzzles could end after the first correct moves.

Limits and findings:

- Mistakes depend on analysis Lichess already holds. If fewer than 20 recent games have it, up to 60 older analysed games are added, beyond the 3 months in S3.
- **60% of the sample player's mistakes were uncategorised** (147 of 247 in 75 games), above the 40% limit in AC-5. Lichess gives less detail than our own engine runs, which reached 35% on the owner's games. The types are unproven.
- Not shown: difficult good moves and tactics found, because Lichess does not share second-best moves. So trends use mistakes per 100 moves, and only checkmates can count as a strength.
- Progress labels are calculated once, without the two-check rule (RI-6). For the sample player, newer games are compared with older ones instead of by date.
- Own-mistake puzzles accept only the engine's first choice or a checkmate (BR-6 not met).
- Not tested: a real phone, a screen reader, or a full keyboard-only run.

## Finding: where time matters (2026-12-29)

**Game analysis is the bottleneck, and only when many games arrive at once.** One new game is quick. A first import, or several users importing together, is not.

**Was it measured for this?** Not originally. Part B measured speed to check the 5-minute target for one game (NFR-3) and to choose the engine budget. The same number shows the queue problem below, but a queue with several users has not been tested.

| Step | Time | Type | Where it matters | Bottleneck? |
| --- | --- | --- | --- | --- |
| Analyse one game | 12.5 s median, 21.6 s slowest | Measured, Apple M3, 20 games | After playing: a new game is ready in under half a minute | No |
| Analyse a first import of 200 games | about 42 min with one engine, 10 min with four | Calculated: 200 × 12.5 s | First use: the last game is ready long after the first | **Yes** |
| Ten users each import 200 games | about 7 h with one engine, 1.7 h with four | Calculated | Launch day with all invited users | **Yes, the worst case** |
| Ten users play 5 games each in a day | about 10 min with one engine | Calculated; 5 games is an assumption | Normal days | No |
| Fetch 200 games from Lichess | 8.4 s | Measured once in the browser | The player watches the counter before confirming | No, but it is a visible wait |
| Fetch 200 games from Chess.com | under 1 s | Measured, two lookups in the browser | Same | No |
| Read and judge 399 stored games | under 0.3 s | Measured in the desktop browser; not every game was analysed | Opening Home and Progress | No on this Mac; phone not measured |

The connection check later that day (0.25 to 0.43 s per site) only confirmed that the internet was working. It is one request per site and says nothing about bottlenecks.

**What this means for the design**

- Show each game as soon as it is ready, newest first (NFR-3), so nobody waits for the whole import.
- Let users take turns (BR-16, AC-30), so one large import does not hold up another user's new game.
- The number of engines running at once sets the total time. More processor cores help the queue; they do not make one game faster.
- The 5-minute target does not reveal this problem. A server 12 times slower would still pass it for the slowest game measured (24.8 s scaled to 40 moves), but a 200-game import would take over 8 hours with one engine.

**Still unknown:** speed on the Coolify server, which decides everything above; time added by the final mistake type rules; the queue with several users; and Lichess limits when one server fetches for everyone.

**Next test, in architecture step 5:** repeat the speed test on the chosen server with one engine and then with as many as it has cores, then queue a 200-game import and add another user's new game (AC-16, AC-30).

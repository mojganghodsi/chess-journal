# Prototype evaluation

Status: Parts A (account and import) and C (review board and practice line) built and tested 2026-12-22, awaiting owner feedback. Part B (categories and speed, H1 and H2) not run.

## Decision and hypothesis

Decide whether mistake categories are reliable enough to build progress tracking and puzzles on.

- **H1:** Rules applied to Stockfish output label at least 80% of categorised mistakes correctly (AC-5).
- **H2:** A 40-move game can be analysed within 5 minutes (NFR-3).

- **H3 (Part A, added at the owner's request):** Choosing a platform and entering a username is enough to fetch a player's recent games as PGN, without a password.

## Part A: account and import

Artifact: [prototype/index.html](prototype/index.html), disposable. Covers FR-1, FR-2 (on demand only), FR-14 and FR-15. Built and tested by the main session; the specialist engineer and Arena were not used because there is one simple candidate.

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

Comparison page: [prototypes/index.html](prototypes/index.html). Built by the main session; Arena and specialist agents not used.

| Design | Idea | Strength | Weakness | Taps from opening to a puzzle |
| --- | --- | --- | --- | --- |
| [A. Tabs](prototypes/design-a-tabs/index.html) | Four bottom tabs; the earlier design, refined | Everything has a fixed place | Starts on a summary; a weakness and its games sit in different tabs | 1 |
| [B. One at a time](prototypes/design-b-one-at-a-time/index.html) | Opens on the newest mistake; one thing per screen | Fastest start; main buttons under the thumb | Games and progress are behind a menu; topics are hard to compare | 0 |
| [C. Topics](prototypes/design-c-topics/index.html) | Opens on what to work on; each topic holds trend, mistakes and puzzles | Weakness leads straight to positions and puzzles | Less natural for looking at today's game; depends most on category accuracy (H1, untested) | 1 |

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

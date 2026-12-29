# When Stockfish or its settings change

Status: DRAFT, step 4 of 5 (Go into detail), part 2, 2026-12-29. Written by the main session. **Option D and its rules accepted by the owner on 2026-12-29.** Nothing has been built or tested.

Covers BR-2, BR-11, FR-7, AC-23 and process P9.

## Two different changes

| Change | Example | Work |
| --- | --- | --- |
| **Rules** | A mistake starts at 12 points instead of 10 | Small. Labels are rebuilt from stored engine results, for every game. Already agreed (BR-11) |
| **Engine** | Stockfish 20, or a deeper level than medium | Large. Stockfish must look at each game again |

This document is about the second. Results from two engines must never be compared silently (BR-2): a new engine may find more mistakes, and the player would seem to get worse.

## Options

About 60 seconds a game is assumed, alone, at this Mac's speed. It is derived from the 77 s measured with four games at once, not measured directly. The other numbers assume 100 users, 3 games a day each, after a year, with two engine cores.

| | Games to redo | Engine time | Effect |
| --- | --- | --- | --- |
| A. Everything, then switch | 129,500 | About 45 days | Everything comparable, but a long wait |
| B. Nothing old | 0 | None | Progress starts again from zero, and needs 20 new games per period |
| C. The last 6 months only | 54,600 | About 19 days | Recent progress works; older games can never be compared |
| **D. The last 6 months first, the rest when idle (chosen)** | 54,600, then 74,900 | About 19 days, then about 26 in idle time | Recent progress works early; older games join later |

With 10 users, everything takes about 4.5 days.

## How D works

1. **Only on purpose.** The Stockfish version and settings are fixed. They never update by themselves; the operator starts a change.
2. **One user at a time.** Everyone else stays on the old engine, so both versions are installed during the change.
3. **New games always come first.** Redoing old games uses only spare engine time.
4. **Then that user switches at once.** Until their last 6 months are ready, they see the old results everywhere. One user's 6 months, about 550 games, takes about 4.6 hours on two cores.
5. **Older games follow,** newest first. Until a game is redone it can be opened with its old result, marked "Analysed with an older version", and is left out of progress. Progress says from which date it counts.

## What stays the same

- Notes, reasons and puzzle results belong to the game and move, so none are lost.
- If a move is no longer a mistake, its puzzle leaves the practice line and its past results are kept.
- The change stops and continues safely if the server restarts.

## Edge cases

| Case | Result |
| --- | --- |
| A game arrives while its user is being redone | Analysed with the new engine only. It can be reviewed at once, and joins progress when the user switches |
| The new engine turns out to be worse | Old results are kept until the operator confirms the change, so users can be switched back |
| The phone is offline during the switch | It keeps the old results, then downloads the new ones and changes over in one step |
| A user unlinks or deletes their account | Their waiting work is dropped and late results are refused |
| Another engine change starts before the first ends | Not allowed; the first must finish or be cancelled |

## Costs and risks

- Storage grows during a change, because old and new results are both kept. The size per game is not measured.
- Each phone downloads its user's analysis again.
- 6 months allows 3 months to be compared with the 3 before.
- The server may be slower than this Mac, and all times grow with it.

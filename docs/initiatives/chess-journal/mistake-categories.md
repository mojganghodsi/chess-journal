# Mistake categories in detail

Status: DRAFT, step 4 of 5 (Go into detail), part 2, 2026-12-29. Written by the main session. **All rules accepted by the owner on 2026-12-29**, including CA-1 to CA-3, the smaller choices and the stage limits. Changed the same day by the owner: missed mates while still winning, the length of the opening, and "Lost a pawn" as its own category. Checked by two other LLMs, not yet by a person; see the [test](category-accuracy-test.md).

Covers FR-5, FR-7, AC-4, AC-5, BR-10, BR-12, and RI-4, RI-5 and RI-9 from [architecture-round-3.md](architecture-round-3.md). Uses the engine level accepted in [analysis-speed-test.md](analysis-speed-test.md).

## The idea

Stockfish says how much a move lost, not why. Fixed rules ("detectors") compare two lines it gives us:

- **The better line:** what the player could have had.
- **The punishment:** the opponent's best line after the move played.

If the better line wins something, the player **missed** it. If the punishment wins something, the player **allowed** it. No AI is involved. Only the player's own mistakes get a category (BR-12).

## What went wrong: the category

| Category | Rule | Example sentence |
| --- | --- | --- |
| Missed mate | The better line is a forced mate in 5 moves or fewer | "Mate in 2 was available, starting with Qxf7+." |
| Missed tactic | The better line wins material within 3 of the player's moves. Named as a fork, pin, skewer, discovered attack or free piece where recognised | "Nc7 forks the king and the rook." |
| Hanging piece | The opponent can simply take a knight, bishop, rook or queen and come out ahead on that square. The app names it: "Hanging piece: rook" | "This left your knight on e4 to be taken." |
| Allowed a tactic | The punishment wins material within 3 of the opponent's moves, or is mate in 5 or fewer, and it is not a simple hanging piece | "This lets Black fork your king and rook with Nc2." |
| Lost a pawn | None of the above, and the opponent can simply take a pawn for nothing | "This left your pawn on e5 to be taken." |
| Uncategorised, shown as "Other" | None of the above | "Better was Nf6. This cost 12 points of winning chance." |

"Wins material" means at least 2 points, counting pawn 1, knight and bishop 3, rook 5, queen 9. Losing one pawn is therefore not a tactic. If the pawn could simply be taken, it is "Lost a pawn".

## When it happened: the game stage

Every mistake also gets one stage, whatever its category. Example: "Missed tactic (fork). Happened in the endgame."

| Shown as | Rule (settles RI-4) |
| --- | --- |
| Happened in the opening | Usually the first 10 to 15 moves (owner). Exactly: moves 1 to 10 always, then until each side has at least three of its four knights and bishops off their starting squares or captured, but never past move 15 |
| Happened in the middlegame | Neither of the others |
| Happened in the endgame | Each side has at most a queen, or a rook and one minor piece. This wins over the opening rule. A game never goes back to an earlier stage |

Until now a fork missed in an endgame counted only as a missed tactic, which made endgame results look better than they were.

## Choices

| ID | Choice | Alternatives | Why |
| --- | --- | --- | --- |
| CA-1 | Add "Allowed a tactic" | Leave these uncategorised, as in round 3; or merge them with "Hanging piece" | Otherwise a move that walks into a fork or a mate has no explanation. Merging would hide two different habits: leaving pieces loose, and not looking at the opponent's reply. Added to the requirements as revision 7 |
| CA-2 | One category per mistake: the one that explains more | Show several | Counts stay simple and each mistake is counted once |
| CA-3 | A miss counts as a **chance** only if every move without that gain is at least 10 points worse. A forced mate in 3 or fewer always counts | Count every tactic on the board | If another move is equally good, not playing the tactic is no mistake. The chance is still decided without looking at the move played |

### How CA-2 decides

Confirmed by the owner on 2026-12-29 over the fixed order in the earlier design (RI-5, ER-4).

1. If the better line is a mate within the limit, it is "Missed mate".
2. If the punishment is a mate within the limit, it is "Allowed a tactic".
3. Otherwise compare the material: what was missed against what was allowed. The larger wins; if equal, "missed".
4. If neither reaches 2 points, but a pawn could simply be taken, it is "Lost a pawn".
5. Otherwise it is uncategorised.

## Smaller choices

- Mates longer than 5 moves are judged by the other rules, because few people could find them.
- The opponent's mistakes are marked but get no category.
- A mistake can also carry "time trouble" or "moved too fast"; those are separate labels.
- Missed mates and tactics are measured as chances found; the other categories per 100 moves (FR-7). Each stage is measured per 100 moves played in that stage (RI-8, part 7).
- The rules belong to the versioned rule set, so changing them re-labels games without running the engine again (BR-11).

## Puzzles for each category

The player's own mistakes always come first.

| Category | Lichess theme |
| --- | --- |
| Missed mate | `mate` |
| Missed tactic | The matching one, such as `fork`. A missed free piece uses `hangingPiece` |
| Hanging piece | `hangingPiece` is the nearest, but it trains taking the opponent's loose pieces, not protecting your own |
| Allowed a tactic | `defensiveMove` may fit. **Not verified** |
| Lost a pawn | The theme of the stage it happened in |
| Uncategorised | The theme of the stage it happened in: `opening`, `middlegame` or `endgame` (owner, 2026-12-29) |

For a stage, the player can practise `opening` or `endgame` puzzles. These are tactics from those stages, not theory.

## Edge cases

| Case | Result |
| --- | --- |
| A mate was missed, but the player is still winning easily | A mate in 3 or fewer: a "Missed mate" mistake and a missed chance (owner, BR-1). A longer mate: not a mistake, because little winning chance was lost |
| A piece was already attacked and the player ignored it | "Hanging piece" |
| A piece was given up on purpose and the engine agrees | Not a mistake |
| Material is won, then lost again a move later | Counted at the end of the exchange, not at the first capture |
| The win of material is slower than 3 moves | Uncategorised |
| A mistake fits "Missed tactic", but several moves were nearly as good | It keeps its category, but is not counted in chances |
| The engine's line is too short to show the gain | Uncategorised, rather than a guess |

## Risks

- **Accuracy is not proven (AC-5).** Two other LLMs labelled the same 50 mistakes on 2026-12-29: one gave the app's answer for 38, the other for 31 after six clear errors were corrected. No person has checked them yet; the owner accepted this as an open risk. See the [category accuracy test](category-accuracy-test.md). A wrong category also gives a wrong sentence and a wrong theme puzzle.
- **More engine time.** Finding chances may send more positions to the second pass than the 22% seen in the speed test.
- **More false progress labels.** Six categories and three stages make nine figures instead of six. The chance that a single check shows at least one false change rises from about 47% to 61% (1 − 0.9⁹, assuming independence). RI-6 in part 7 reduces this.
- **Lichess tagger code cannot be copied** without taking on its licence ([ADR-4](adrs/004-own-detectors-and-board.md)), so our rules start untested.

## How to test it

See the [category accuracy test](category-accuracy-test.md).

**If it fails:** merge into fewer, broader categories, such as "missed something", "allowed something" and "other".

# Category accuracy test

Status: **APPROVED for a first round of 50 mistakes, labelled by the owner (2026-12-29: "Start with 50").** **Checked by two other LLMs on 2026-12-29** (38 and 31 of 50 the same as the app; see "Second opinion"). **Open risk, accepted by the owner:** not yet checked by a person. AC-5 needs 100, so 50 can only give a rough answer. Covers FR-5, FR-7, AC-5 and hypothesis H1. Tests the rules in [mistake-categories.md](mistake-categories.md) at the medium engine level.

## First round: what differs from the plan below

- 50 mistakes instead of 100 to 130, picked at random from the **owner's own** mistakes in the test games. "Other" ones are included as they come.
- With 50 labels the margin is about 11 points either way, and wider once "Other" is left out. Only a very good or very bad result says anything.
- One answer per mistake. The optional second category and tactic name are left out to keep it short.
- The page also offers "I lost a pawn for nothing", a type the owner added in another session, so that the answers stay usable for both versions of the rules. It is a category of its own (owner, 2026-12-29).
- The page is adapted from the labelling page of that other session.

### Progress, 2026-12-29

- 60 public Lichess games downloaded; 55 had at least 20 half-moves. 20 were used to adjust the rules and 20 others for the test.
- The rules were frozen before any test result was looked at; a checksum confirmed that they had not changed. They were changed once afterwards, to recognise lost pawns, and frozen again. Lost pawns were first counted under "Hanging piece", then as their own category; this changes only the name. That was before any label was given, and without looking at the app's answers for the test games. The 50 positions stayed the same.
- The owner decided afterwards that missing a mate in 3 or fewer while still winning is always a mistake. Such moves are not in this sample, which holds only moves that lost 10 points or more. The rule is exact, so it needs an automatic check rather than labels.
- The test games hold 75 mistakes by the owner; 50 were picked at random. **Labels: waiting for the owner.**
- **Engine work:** 33% of positions needed the second pass, against 22% in the speed test. A 40-move game took about 77 s with four games at once. One game alone was not timed.
- **Missed chances:** none in 100 random positions that the second pass had skipped. The true share could still be up to about 3%.

### Second opinion from two other LLMs

Asked for by the owner on 2026-12-29. The same 50 positions, with the same labels and without the app's answers, are in [labelling-handout.md](labelling-handout.md).

- Its answers are compared with the owner's and the app's, and reported separately. They do not count towards the 80% (AC-5), which stays based on a person's labels.
- Language models often misread chess boards, so its answers may be wrong in ways that a person's are not.
- The handout is deleted with the other test files.

**Received 2026-12-29** (which LLM was not said). Only totals are given here, because the owner has not labelled yet.

| Compared with the app, 50 positions | Same label |
| --- | --- |
| As received | 25 |
| After setting right six answers that broke the handout's definition | 31 |

- The six: the LLM chose "missed a checkmate" where the player was checkmated instead. The engine's better line holds no checkmate in any of them, so by the handout's own definition the label is "allowed". The original answers are kept.
- The app put 21 of the 50 (42%) under "Other". The LLM gave a category to 8 of those 21, mostly "missed tactic".
- At least one of these 8 looks like a real gap in the app's rules: a win of material that takes slightly longer than the 3-move limit. **The rules were not changed**, because fixing them with test positions would spoil the test. Any fix needs new games to test it.
- Agreement is not accuracy. Neither side is known to be right.

**A second LLM, received 2026-12-29** (not said which). The app found no "Lost a pawn" among the 50; this LLM found 2, which the app called "Other". The totals are the same whether pawns are a category of their own or not.

| Compared with the app | Same label |
| --- | --- |
| Second LLM, all 50 | 38 (76%); it was unsure about 3 |
| Second LLM, only the 29 that the app put in a category | 23 (79%); unsure about 1 |
| Positions where both LLMs agree (30, first LLM corrected as above) | 28 |

The two LLMs agree with each other on only 30 of 50, less than the second agrees with the app. This suggests that the rules are not badly wrong, but it does **not** meet AC-5, which needs a person's labels, and two LLMs can share the same errors.

## Questions

1. Are at least 80% of the assigned categories right (AC-5)?
2. Which categories are weak?
3. How many mistakes end up as "Other"?
4. How much engine time does finding chances add to the 48 seconds measured before?
5. How many chances does the first pass miss?

## What is needed

| Item | Detail |
| --- | --- |
| A person to label | The owner, or a stronger player the owner trusts. An AI or the agent must not do it: that would not be an independent check |
| Their time | About 1.5 to 2 hours for 100 to 130 mistakes, at roughly a minute each. A guess. It can be done in parts |
| Stockfish 19 for macOS | 82.3 MB from the [official release page](https://github.com/official-stockfish/Stockfish/releases/tag/sf_19), checksum compared before opening |
| chess.js 1.4.0 | Small chess rules package from npm |
| 40 public Lichess games | From the username used for the speed test, if the owner agrees to use it again. 20 to adjust the rules, 20 others for the test |

Everything goes in a temporary folder outside the project. The username goes only to Lichess and is not written in any project file.

## Steps

1. **Build** the detectors as disposable code.
2. **Adjust** them on the first 20 games. These games never count in the result.
3. **Freeze** the rules, then analyse the 20 test games.
4. **Pick at random** from both players' mistakes until 100 have a category, plus up to 30 "Other" met on the way. If 20 games do not give 100, add games, up to 20 more.
5. **Label.** A simple page on this Mac shows one mistake at a time, in random order:
   - the board before the move, the move played, the better line and the opponent's best reply, all of which can be stepped through;
   - the question "What went wrong?", with the categories and "Not sure";
   - optionally, a second category that also fits, and the tactic's name.

   It never shows the app's answer. Answers are saved as you go.
6. **Compare** and report.
7. **Measure** the engine time per game, and run the second pass on 100 random positions it had skipped, to count missed chances.

## How answers are counted

- **Right** means that the app's category is the person's first choice. Matches with the second choice are reported separately.
- "Not sure" is reported, but counted as neither right nor wrong.
- "Other" is reported separately, with how many the person would have put in a category.
- Stages are not part of the 80%. They are checked by automatic tests.
- Results are shown per category with their counts, because a rare one such as missed mate may have too few examples to judge.

## How the result will be used (proposed)

With 100 labels, a result has a margin of about 8 points either way.

| Right | Meaning |
| --- | --- |
| 88% or more | Passes clearly |
| 72% to 87% | Too close to call. Label more, or the owner decides |
| Under 72% | Fails. Fix the rules and test on new games, or use fewer, broader categories |

A category with at least 15 examples and under 70% right is fixed, merged or shown as "Other", even if the total passes.

## What this test cannot tell

- **Other players.** All games come from one account and its opponents, so stronger or weaker players may give other results.
- **Whether the person is right.** There is one labeller, and seeing the engine's lines may influence them.
- **The real server's speed** (AC-16).

## Limits and clean-up

- Engine work stops after 60 minutes, even if unfinished.
- Afterwards, Stockfish, the games, the page and the raw answers are deleted. Only the figures and the final wording of the rules are kept.

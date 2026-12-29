# Requirements

Status: APPROVED by the owner on 2026-12-22, with two changes (FR-2, BR-8). Revision 2 approved the same day. Revision 3 (import confirmation) requested by the owner on 2026-12-28. Revision 4 (multiple users, RI-11 to RI-17) accepted by the owner on 2026-12-29, during architecture. Revision 5 (whole journal offline) follows the owner's choice the same day. Revision 6 (opening and endgame say when a mistake happened) was requested by the owner the same day. Revision 7 ("Allowed a tactic") accepted the same day. Revision 8 (who can invite, missed mates, opening length) decided by the owner the same day. Revision 9 (pawns count under "Hanging piece") accepted the same day. Revision 10 (sign in by emailed link) decided the same day. Source: [discovery.md](discovery.md).

## Objective and success signals

Turn a player's Chess.com and Lichess games into a lasting record of what they get wrong, whether it is improving, and what to practise next.

Proposed signals, with no baseline yet:

- New games appear analysed without manual work.
- The player returns to retry mistakes in most weeks they play.
- For a practised category, its rate in later games can be compared with before.

## First version

**In scope:** game import, Stockfish analysis, mistake categories, strengths, progress over time, clock insights, optional reflections, and puzzles from own mistakes and matching themes.

**Not in scope:**

- The coach, and any AI-written advice. The first version only stores what it will need.
- Weekly focus, opening report, thrown-win report, Maia, coach sharing
- Chess variants, playing games in the app, live-game assistance
- Native mobile apps, payments, public sign-up

## User scenarios and failure paths

1. **First use:** choose a platform, enter a username, check the player and game count, confirm, then see games become analysed. If it is the wrong player, go back; nothing was saved.
2. **After playing:** open the journal, see new games, review key mistakes, optionally tap a reason or write a note.
3. **Practice:** solve a mix of own mistakes and same-theme puzzles.
4. **Check progress:** see which categories are improving, worsening, or lack enough games to tell.
5. **Failures:** unknown username; platform unavailable or rate limiting; game with no clocks; analysis interrupted; too few games for a trend.

## Requirements

Evidence codes: **O** = owner request or decision; **D** = discovery finding; **P** = proposal needing approval.

| ID | Type | Requirement | Acceptance criterion ID | Evidence / rationale |
| --- | --- | --- | --- | --- |
| FR-1 | Functional | Let the player choose a platform, enter their username and fetch their games. Chess.com, Lichess or both can be linked | AC-1 | O, D |
| FR-2 | Functional | Pull games as PGN from the linked platforms: recent games at first, then new ones automatically at least daily, plus on demand. Keep the original PGN. Import shows how many games were found, not a list of them | AC-2 | O |
| FR-3 | Functional | Analyse each imported standard game with self-hosted Stockfish 19 | AC-3 | O |
| FR-4 | Functional | Let the player pick any game and replay it on a board, with every mistake and blunder by both players marked. Show the player's 3 costliest first, with all others available, plus difficult good moves they found | AC-4 | O |
| FR-5 | Functional | Give each mistake a category, or "uncategorised" | AC-5 | O, D |
| FR-6 | Functional | Show frequent mistakes, weaknesses and strengths across games | AC-6 | O |
| FR-7 | Functional | Show progress or regression per category over a chosen period. For tactics and mates, use chances found out of chances available; for other categories, mistakes per 100 moves | AC-7 | O |
| FR-8 | Functional | Show clock insights: mistakes in time trouble and mistakes on fast moves. Leave out games played over several days | AC-8 | O |
| FR-9 | Functional | Offer an optional one-tap reason and an optional short note on each mistake | AC-9 | O |
| FR-10 | Functional | Create puzzles from the player's own mistakes | AC-10 | O |
| FR-11 | Functional | Suggest different puzzles on the same theme, using the Lichess puzzle database, with no limit on how many the player can solve | AC-11 | O, D |
| FR-12 | Functional | Repeat puzzles: next day after a fail; 3, 7, then 21 days after the first, second and third solve in a row. The third solve means "learned", and the 21-day return is a final check | AC-12 | O |
| FR-13 | Functional | Keep games, mistakes, notes and puzzle attempts linked, so a later coach can use them | AC-13 | O |
| FR-14 | Functional | Require sign-in to open the journal. One account per person, by invitation only. The owner starts with access and invites others; every user can invite others. People sign in with a link sent to their email address; there is no password. There is a way for the operator to remove a user | AC-20 | O |
| FR-15 | Functional | Let the player unlink a username at any time, including straight after or during an import of the wrong player; export their journal; and delete their account and journal | AC-21 | O |
| FR-16 | Functional | Let the player choose puzzle difficulty. It defaults to their rating level; once chosen, it stays until they change it | AC-19 | O |
| FR-18 | Functional | Before a first import, show who was found and how many games there are to import, and ask the player to confirm that user | AC-26 | O |
| FR-19 | Functional | Let a user be signed in on at most two devices at a time | AC-28 | O |
| BR-1 | Business rule | A move is judged by lost winning chances: a **mistake** loses 10 to under 20 percentage points, a **blunder** 20 or more. Missing a forced mate in 3 moves or fewer is always at least a mistake, even when still winning. The same rule applies to both players | AC-3 | O; blunder limit and "3 moves" P |
| BR-2 | Business rule | Analysis settings are fixed and recorded; results from different settings are never compared silently | AC-7 | P |
| BR-3 | Business rule | Trends compare similar time controls, need at least 20 games per period, and change label only when the difference exceeds normal variation (90% confidence) | AC-7 | O |
| BR-4 | Business rule | Reflections never block or delay any task | AC-9 | O |
| BR-5 | Business rule | The player's reason is stored beside the engine's category and never overwrites it | AC-9 | P |
| BR-6 | Business rule | An own-mistake puzzle accepts any move about as good as the best one; unclear positions are not used | AC-10 | P |
| BR-7 | Business rule | A game appears once in each journal, however often it is imported. Two users who played each other each have it | AC-2 | P |
| BR-8 | Business rule | Progress labels change only on sustained evidence from games. One puzzle or one game never triggers "worsening"; puzzle feedback covers only that puzzle | AC-18 | O |
| BR-9 | Business rule | Practice order: puzzles from the newest games' mistakes first, then repeats that are due, then same-theme puzzles | AC-22 | O; order after the first group P |
| BR-10 | Business rule | A **strength** is a category where the player finds at least 75% of available chances, over at least 20 chances | AC-6 | O; numbers P |
| BR-11 | Business rule | Definitions live in one versioned rule set in the app. The player can read them but not edit them. Changing them re-labels all stored games, so old and new results stay comparable | AC-23 | P |
| BR-12 | Business rule | Opponent errors are shown but never count in the player's own mistakes or trends | AC-4 | P |
| NFR-1 | Privacy | Notes are private, and are not sent to an AI service unless the player agrees | AC-14 | P |
| NFR-2 | Reliability | Interrupted imports and analysis resume without lost or duplicate results | AC-15 | P |
| NFR-3 | Speed | A newly imported 40-move game is analysed within 5 minutes when the queue is empty. Within each user, newest games come first; users take turns, and a new game from an existing user does not wait for another user's whole first import. The expected wait is shown. Each game is usable as soon as it is ready | AC-16 | O, target not benchmarked |
| FR-17 | Functional | Move pieces directly on the board, by dragging or by tapping a piece and then a square. No typed moves | AC-24 | O |
| NFR-5 | Mobile | Design for phones first; larger screens adapt from that | AC-25 | O |
| NFR-4 | Accessibility | Core tasks work by keyboard and on a phone-sized screen; colour is never the only signal | AC-17 | P |

**Starting categories (O):** hanging piece (including pawns, naming what was left), missed tactic (with theme where known), missed mate, allowed a tactic, uncategorised (shown as "Other"). Rules: [mistake-categories.md](mistake-categories.md). Each mistake also shows when it happened: opening (usually the first 10 to 15 moves), middlegame or endgame. "Time trouble" and "moved too fast" are separate labels, because a rushed move can also be a missed tactic.

**One-tap reasons (O):** didn't see it, misjudged, rushed, forgot the opening.

## Acceptance criteria

- **AC-1:** A valid username links on either platform. An unknown one shows a clear error and saves nothing.
- **AC-2:** New finished games appear without user action within 24 hours. The original PGN is stored unchanged with each game. Importing twice creates no duplicates. The import screen shows a running count, then the total found; choosing a game happens on a separate Games screen. If a platform is unavailable, existing data still works and import retries later.
- **AC-3:** Every completed analysis stores an evaluation for each position, plus engine version and settings. Unsupported variants are marked as skipped.
- **AC-4:** From the game list, the player opens any analysed game on a board and can step forward, back, and jump to any marked move. Every mistake and blunder by either side is marked and distinguishable without relying on colour. Each shows the move played and a better move; the player's own also show a category. A game with none says so. Games without moves cannot be opened for review.
- **AC-5:** On a hand-labelled sample of at least 100 mistakes, at least 80% of assigned categories are correct. "Uncategorised" results are reported separately. *Proposed threshold; to be tested in the prototype.*
- **AC-6:** Each listed weakness or strength links to the games behind it. Strengths follow BR-10, and a category with too few chances is not called a strength.
- **AC-7:** Each category shows improving, worsening, "no clear change" or "not enough games", with the number of games and chances used. Games without moves do not count.
- **AC-8:** Insights show counts by time remaining and move speed. Games without clocks and games played over several days are excluded, and the number excluded is shown.
- **AC-9:** Every review and puzzle task can be completed without giving a reason or note. Both can be added, edited or deleted later.
- **AC-10:** An own-mistake puzzle starts from the position before the mistake, does not reveal the answer, and links to the game afterwards.
- **AC-11:** Theme puzzles match a tracked category and do not repeat a recently solved puzzle. The player can always ask for another; there is no daily cap. If no unsolved puzzle fits the theme and difficulty, the app offers the nearest difficulty in the same theme and says so.
- **AC-12:** Review dates follow the 1, 3, 7 and 21-day schedule, and a fail restarts it. The next review date is stored. Unlimited extra practice stays available at any time.
- **AC-13:** For any mistake, its game, position, category, clock, reason, note and related attempts can be retrieved together.
- **AC-14:** One player's data cannot be read without access to their journal. A signed-in user can never read or change another user's data. No first-version feature sends notes to an outside service.
- **AC-15:** Stopping the worker mid-game and restarting it yields one complete analysis.
- **AC-16:** Measured on the chosen server over at least 20 games. During a first import, games become reviewable one by one, newest first, with progress shown.
- **AC-17:** Import, review, note and puzzle flows pass keyboard and small-screen checks.
- **AC-18:** Solving or failing any number of puzzles leaves every progress label unchanged. "Worsening" appears only when both compared periods meet the AC-7 minimum. After a puzzle, the app shows only the result and the explanation of that position.
- **AC-19:** Before any choice, difficulty follows the player's rating level. A chosen difficulty survives closing the app, signing in again and new games, and is never changed automatically. The player can return to the rating-level default. Own-mistake puzzles are not filtered by difficulty.
- **AC-20:** Without signing in, no game, note or result can be viewed or requested. Apart from the owner's first account, an account can be created only with an invitation, which any signed-in user can make. Signing out ends access on that device and clears journal data stored there.
- **AC-21:** "Unlink" is offered on the import screen, during and after an import, and in Account. Unlinking stops any import or analysis still running for that user, stops future imports, and asks whether to keep or remove games already imported. Export produces a file with games as PGN plus mistakes, notes and puzzle attempts. Deleting the journal asks for confirmation, states that it cannot be undone, and removes that person's account and data without affecting anyone else. Data removed by deleting an account, or by unlinking with "remove games", is gone from all backups within 7 days, and restoring a backup never brings it back. The app says so.
- **AC-22:** After a new game is analysed, its mistake puzzles are at the front of the practice line, newest game first, ahead of older ones.
- **AC-23:** A "How moves are judged" page shows the current definitions. After a definition change, every stored game carries labels from the same rule version.
- **AC-24:** In puzzles, a piece moves by drag or by two taps, and its legal squares are shown. An illegal move returns the piece and explains why. The board also works from a keyboard.
- **AC-25:** At 320 to 430 px wide, every screen works without sideways scrolling, the board spans the full width, and the main sections stay reachable from the bottom of the screen.
- **AC-26:** After a username is entered, the app shows the platform, username, current rating and last-seen date where available, and the number of games to import, then asks "Import games from this user?" Nothing joins the journal until the player confirms. "No, change username" returns to the form. If more than 200 games exist in the period, the app says that only the newest 200 will be imported. With no games to import, it says so before asking. Later daily and on-demand checks of a confirmed user do not ask again.
- **AC-27:** After a completed sync, with the connection off, every analysed game opens, own-mistake puzzles and the offline puzzle pack work, and progress shows for any period. Notes and results made offline appear on the server once each after reconnecting. Unsent items are counted on screen. If a note was changed on both devices, the version written last is kept. (S2)
- **AC-28:** Two devices can be signed in at once. Signing in on a third asks which device to sign out, and that device can no longer open the journal after its next contact with the server.

## Assumptions, constraints and open decisions

- **S1:** The server serves multiple users; in each installed app, one user is signed in at a time. *Corrected by the owner on 2026-12-29; it previously said one player, the owner.* It grows to about 100 users, not on the first day. Open public sign-up would still add scaling, terms and licence work.
- **S2:** It is a phone-first web app that opens in the browser and can be installed. Offline, the player can use their whole journal: review, practise, see progress and write notes. Unsent notes and puzzle results are sent later. Importing and account actions need a connection. A native app stays out of scope.
- **S3:** The first import covers the last 3 months, capped at 200 games.
- **S4:** "Caching" in the owner's 2026-12-22 message is read as "coaching".
- Linking a username does not prove ownership of that account. This is acceptable for S1, not for a public release.
- Engine compute cost and speed are unmeasured.
- Lichess puzzle ratings are not on the same scale as game ratings, so the default difficulty (FR-16) needs a conversion.
- AC-5: 80% on 100 labels has a margin of about 8 points either way, so a result near 80% is inconclusive.
- Platform terms and licences need checking before public release.

### Prototype questions

1. Can mistakes be categorised accurately enough (AC-5)?
2. How long does one game take, and at what settings (NFR-3)?
3. Does the review, reflect, practise flow feel quick?

## Self-review

Done by the main session, not an independent critic.

| Challenge | Result |
| --- | --- |
| Fewer mistakes may reflect weaker opponents or fewer games | Partly handled by BR-3; opponent strength is not controlled for |
| Categories could be wrong and mislead the player | AC-5 threshold, "uncategorised", and first prototype |
| Own-mistake puzzles can be ambiguous | BR-6 |
| Better puzzle results may not mean better games | Progress is measured on games; puzzle results stay separate |
| Notes may be too sparse for the later coach | Accepted, because notes must stay optional |

## Evidence for the progress rule (BR-3)

Simulation run 2026-12-22: 20,000 trials per case, random variation only, assuming an average of 1 mistake per game in a category. Real games may vary more.

| Games per period | True change | Label shown if any difference over 10% counts | Label shown with the 90% rule |
| --- | --- | --- | --- |
| 20 | None | 75% (all false) | 10% (all false) |
| 20 | 30% fewer mistakes | 86% | 28% |
| 50 | 30% fewer mistakes | 89% | 50% |
| 100 | 30% fewer mistakes | 95% | 74% |

Consequence: with only 20 games, the app will often say "no clear change" even when the player is improving. Large changes show sooner; smaller ones need more games.

## Approval status

Approved by the owner in chat on 2026-12-22 ("the rest we agree on"), covering scope, S1 to S4 and the proposed thresholds, with these changes:

1. Games are pulled as PGN (FR-2, AC-2).
2. No quick "worsening" feedback after a puzzle (BR-8, AC-18).

Thresholds are approved as targets; none has been tested.

Approved by the owner in chat on 2026-12-22: unlimited puzzles drawn from Lichess (FR-11, AC-11), and player-set difficulty that persists (FR-16, AC-19).

Approved by the owner in chat on 2026-12-22: sign-in (FR-14, AC-20) and data controls (FR-15, AC-21), formerly R-1 and R-2; platform and username entry (FR-1).

Approved by the owner in chat on 2026-12-22 (revision 2, now merged above): stricter progress rule, chances-found measure, definitions, 3 costliest first with all mistakes reviewable, repeat schedule, newest-first analysis, and multi-day games left out of clock insights. Added by the owner: board replay with both players' errors, and newest-mistake puzzles first.

Approved by the owner in chat on 2026-12-22 (prototype feedback): phone-first design (NFR-5), pieces moved on the board (FR-17), and import showing only a count (FR-2).

Requested by the owner in chat on 2026-12-28 (revision 3, during architecture): confirm the user before importing, show how many games there are, and make unlinking a wrong user easy (FR-15, FR-18, AC-21, AC-26). The player details shown and the "do not ask again" rule were filled in by the main session.

Accepted by the owner in chat on 2026-12-29 (revision 4, during architecture, "yes, lets move on"): changes RI-11 to RI-17 for multiple users, invitation-only sign-up and the offline behaviour in S2.

Chosen by the owner in chat on 2026-12-29 (revision 5): the whole journal is on the phone in the first version (S2). The wording of S2 and AC-27 was written by the main session.

Requested by the owner in chat on 2026-12-29: at most two devices per user (FR-19), and the latest version of a note wins (AC-27). The third-device rule was written by the main session and accepted by the owner the same day.

Requested by the owner in chat on 2026-12-29: backups are cleaned up weekly, so that unlinked users' data is deleted from them (AC-21). The restore rule, and leaving games in backups when the player chooses to keep them, were filled in by the main session.

Requested by the owner in chat on 2026-12-29 (revision 6): opening and endgame are not kinds of mistake; they are shown as when it happened (FR-5). Adding the middlegame, so that every mistake has a stage, was filled in by the main session.

Accepted by the owner in chat on 2026-12-29 (revision 7, "Accept all"): the category "Allowed a tactic" and the category rules.

Decided by the owner in chat on 2026-12-29 (revision 8): the owner has access first and invites others, who can also invite others (FR-14, AC-20); missing a mate while still winning is still a mistake (BR-1); the opening is usually the first 10 to 15 moves. Asking whether to keep or remove games when unlinking (AC-21) was confirmed. The limit of 3 moves in BR-1 was filled in by the main session.

Accepted by the owner in chat on 2026-12-29 (revision 9, "ok add it"): no separate category "Lost a pawn"; pawns left to be taken count under "Hanging piece", which shows what was left.

Decided by the owner in chat on 2026-12-29 (revision 10, "Use emailed links"): signing in by a link sent by email, without passwords (FR-14). The details belong to architecture step 4, part 5.

Filled in by the main session and open to correction: the 20-point blunder limit, the strength numbers (75% over 20 chances), the order after recent mistakes, where definitions are kept (BR-11), and opponent errors not counting (BR-12). The mistake, blunder and strength limits will be tuned in the prototype.

# Initiative: Chess Journal

- Owner: project owner (requester)
- Goal: turn a player's Chess.com and Lichess games into a lasting record of strengths, weaknesses and progress, with matching puzzles
- Current phase: Architecture, round 3, open
- Discovery: direction confirmed by owner; target user carried forward as an assumption
- Refinement: approved 2026-12-22, including revision 2; revision 3 added 2026-12-28 at the owner's request, without reopening the phase
- Prototype: closed 2026-12-28 by the owner in round 5 with design A chosen; step 4 (Deepen) skipped by the owner. Rounds 1 and 2 built and tested one design (Parts A and C); three designs were compared in round 4. Part B (categories, speed) not run
- Architecture: resumed 2026-12-28, round 3, draft awaiting owner feedback; RI-1 to RI-10 unanswered
- Specification: not started

## Artifacts

- [discovery.md](discovery.md)
- [requirements.md](requirements.md) (approved)
- [prototype-evaluation.md](prototype-evaluation.md) (Part A and C results, Part B plan)
- [design-decision.md](design-decision.md) (design A chosen)
- [architecture.md](architecture.md), [api-contracts.md](api-contracts.md), [adrs/](adrs/) (drafts)
- [prototypes/index.html](prototypes/index.html) (three designs, disposable)
- [prototype/index.html](prototype/index.html) (rounds 1 and 2, disposable)

## Approvals (decision, approver, date or reference)

- 2026-12-22, owner, in chat: self-hosted Stockfish 19; own-mistake and same-theme puzzles; optional one-tap reason and note; clock insights; coach deferred to a later step.
- 2026-12-22, owner, in chat: scope approved ("the rest we agree on") with two changes: pull games as PGN; no quick "worsening" feedback after a puzzle.
- 2026-12-22, owner, in chat: unlimited puzzles from Lichess; puzzle difficulty set by the player and persistent, defaulting to rating level.
- 2026-12-22, owner, in chat: sign-in and data controls added as requirements and to the prototype, with platform choice and username entry.
- 2026-12-22, owner, in chat: requirements revision 2 approved and merged; board replay with both players' errors and newest-mistake puzzles first added.
- 2026-12-22, owner, in chat: phone-first design; pieces moved on the board, not typed; import shows only the number of games found.
- 2026-12-28, owner, in chat: moved on to architecture by typing "/architect-phase" (no other words). Under the phase loop this also approves the round 2 phone design.
- 2026-12-28, owner, in chat: before importing, ask "do you want to import from this user" and show how many games there are; provide a way to unlink the wrong user.
- 2026-12-28, owner, in chat: reopened the prototype phase by typing "/prototype" (no other words). Recorded as the instruction to return; it does not approve the architecture draft.
- 2026-12-28, owner, in chat: agreed the frame and the move to Explore: "Build the three".
- 2026-12-28, owner, in chat: chose design A (Tabs) over B and C: "A is better". No reason given.
- 2026-12-28, owner, in chat: asked for a full prototype build with backend and frontend, then withdrew it before anything was built: "you dont need to, lets close it here". Recorded as stopping work, not as approval to resume architecture.
- 2026-12-28, owner, in chat: moved on to architecture by typing "/architect-phase" (no other words), after choosing design A.

## Decisions and process notes

- 2026-12-22: Phases run by the main session. No specialist agents, independent critic or Arena used; discovery did not need them.
- 2026-12-22: Likely prototype question: can engine output be classified into mistake categories reliably enough to track?
- 2026-12-22: Requirements self-reviewed by the main session; no independent critic used.
- 2026-12-22: Phase loop adopted at the owner's request: each phase stays open until the owner explicitly says to move on. Prototype is the open phase. The move to it was explicit: the owner typed /prototype ("make prototype for it"). The earlier move, on "the rest we agree on" plus two changes, would not count under this rule.
- 2026-12-28: Architecture drafted by the main session and critiqued by an independent software-architect agent. 12 findings, all accepted. Arena not used: the alternatives were clear enough to compare on paper.
- 2026-12-28: The prototype process now requires three designs to be shown. Rounds 1 and 2 showed one and rejected the others on paper, so exploration restarts at Frame.

## Open questions carried forward from prototype

- Part B not run: category accuracy (H1, AC-5) and analysis speed (H2, NFR-3). Needs the owner's games and permission to download Stockfish 19.
- Should older mistakes drop out of the practice line? (now RI-1)
- Not tested on a real phone or with a screen reader.
- Pawn promotion does not ask which piece to choose.
- Import confirmation (FR-18) is now shown in all three designs, with simulated data.

## Blocking questions

- RI-1 to RI-10 in architecture.md
- Where the app will be hosted

## Next action

Owner reviews the round 3 design. Architecture stays open until the owner says to move on.

# Initiative: Chess Journal

- Owner: project owner (requester)
- Goal: turn a player's Chess.com and Lichess games into a lasting record of strengths, weaknesses and progress, with matching puzzles
- Current phase: Prototype, reopened 2026-12-29 for step 4 (Deepen), round 6, awaiting owner feedback. Refinement for multiple users also stays open at round 5, paused
- Discovery: direction confirmed by owner; target user carried forward as an assumption
- Refinement: approved 2026-12-22, including revision 2; revisions 3 to 7 added 2026-12-28 and 2026-12-29 at the owner's request, without reopening the phase. Reopened 2026-12-29 for multiple users (revision 8 approved the same day; revision 9 draft)
- Prototype: reopened (round 6, Deepen). Design A now works with real games. Previously closed 2026-12-28 in round 5 with design A chosen and Deepen skipped. Rounds 1 and 2 built and tested one design (Parts A and C); three designs were compared in round 4. Part B (categories, speed) not run
- Architecture: approved 2026-12-28 after round 7; RI-1 to RI-10 all agreed. Reopened 2026-12-29 for the tech stack, paused at round 10; the rest stays approved
- Specification: started 2026-12-28, paused at round 6; independent review done

## Artifacts

- [discovery.md](discovery.md)
- [requirements.md](requirements.md) (approved)
- [prototype-evaluation.md](prototype-evaluation.md) (Part A and C results, Part B plan)
- [design-decision.md](design-decision.md) (design A chosen)
- [architecture.md](architecture.md), [api-contracts.md](api-contracts.md), [adrs/](adrs/) (approved)
- [specification.md](specification.md) (draft)
- [prototypes/index.html](prototypes/index.html) (design A working with real games, disposable; [online](https://mojganghodsi.github.io/chess-journal/))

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
- 2026-12-28, owner, in chat: gave definitions of opening, middlegame and endgame (as an image), and "Weakness, at this stage is by lables and thema , later an ai coach/actor will interpret game analyses". Recorded as BR-13 and BR-14. Not an instruction to move on.
- 2026-12-28, owner, in chat: corrected RI-5: "opening, endgame are not mistake time, they are game pohases mistakes can happen in". Removed as categories. The other suggestions were not answered.
- 2026-12-28, owner, in chat: questioned RI-7 ("thats a non fucntional description?"). Rewritten as four exact checks; not yet approved.
- 2026-12-28, owner, in chat: "the rest of item, i agree with your sugegstions". Recorded as agreement to RI-1 to RI-6 and RI-8 to RI-10, with RI-5 as corrected. RI-7 was the item under discussion, so it is not counted. Not an instruction to move on.
- 2026-12-28, owner, in chat: "Rule OK, move on". Approves RI-7 and the architecture draft, and moves to the specification. Carried forward: Part B (category accuracy, speed, tuning of numbers), hosting, no real-phone or screen-reader test, pawn promotion choice.
- 2026-12-29, owner, in chat: answered the specification questions: practice is "a mix of older mistakes and similar puzzels" after new mistakes; Lichess repeats only after a fail; a missed checkmate while winning "seems a mistake"; backup "doesnt matter"; asked whether "work on this" is needed and why games stay after unlinking; the rest good. Not final approval.
- 2026-12-29, owner, in chat: "8. remove it 9. unlining removes everyuthing". Not final approval.
- 2026-12-29, owner, in chat: "1. ok do it 2. i wanna host it on coolify". Permission to download Stockfish 19 and run the test, and the hosting choice. Not recorded as final approval of the specification.
- 2026-12-29, owner, in chat: gave their Lichess username for the test.
- 2026-12-29, owner, in chat: "Add both types" (allowed a tactic or checkmate; lost a pawn).
- 2026-12-29, owner, in chat: typed "/architect-phase": "Reopen architecture for Chess Journal to settle the tech stack only. Keep TypeScript, SQLite and Coolify as decided. Compare options for the web framework, database library and test tools, plus anything else missing., be aware that i need a mobile app". Does not approve the specification.
- 2026-12-29, owner, in chat: asked why Hono and not Elysia. Compared in ADR-7; not decided.
- 2026-12-29, owner, in chat: does not know server-side Node.js or Bun well and is unsure which to choose. Recommendation stays Node.js with Hono; not decided.
- 2026-12-29, owner, in chat: "yes" to "Node.js with Hono, and the installable web app first?". Decided. Store release deferred.
- 2026-12-29, owner, in chat: "there will be multiple users , tnat needs ologin, what about better auth for suthentication". This changes the approved scope (S1, FR-14). Better Auth recommended; reopening refinement recommended, waiting for the owner.
- 2026-12-29, owner, in chat: "Yes, invited only" to reopening the requirements for multiple users, starting with invited people only.
- 2026-12-29, owner, in chat, on sharing analysis: "teh analyses shodul eb async also". Added to BR-16 and AC-30. The other suggestions were not answered.
- 2026-12-29, owner, in chat: "All six are OK". Approves revision 8. Not an instruction to move on.
- 2026-12-29, owner, in chat: "im thinking user signup be with magic link, and no need for admin user". Drafted as revision 9; how people get in without an administrator is open.
- 2026-12-29, owner, in chat: "no i pick 2 now, so some with magic link and the rest with invite, no allowed list". Users invite others. Confirmed afterwards with "yes": only the owner starts without an invitation, everyone else must be invited. The limits (10 accounts, short code, times) were not answered separately.
- 2026-12-29, owner, in chat, on the short code in the sign-in email: "no need for this". Removed. Not an instruction to move on.
- 2026-12-29, owner, in chat: "my prototype is not actually a prototype, is just design mockup", then "yes" to reopening the prototype phase for design A with real Lichess games, and "remove all the old prototypes, and keep the prototype presentable on the githubpages link". Not an instruction to leave refinement.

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
- Resolved in round 6: pawn promotion now asks which piece, and import confirmation (FR-18) works with real players.
- Bottleneck for architecture step 1: game analysis during first imports and with several users, not single games. Server speed is unmeasured. See "Finding: where time matters" in [prototype-evaluation.md](prototype-evaluation.md).

## Blocking questions

- Tech stack: React with Vite, Drizzle, Vitest with Playwright, and the list of smaller choices in architecture.md
- The owner's labels on 100 mistakes, for the type accuracy test
- Where Coolify runs, and the server's size

## Next action

The owner tries the working prototype with their own games and gives feedback. Afterwards, refinement for multiple users is finished. Then the owner says to return to architecture and decides the rest of the tech stack. Afterwards the specification resumes: the owner labels mistakes for the accuracy test, reviews the draft and approves it or asks for changes. The phase ends only with the owner's explicit final approval.

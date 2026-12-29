# Initiative: Chess Journal

- Owner: project owner (requester)
- Goal: turn a player's Chess.com and Lichess games into a lasting record of strengths, weaknesses and progress, with matching puzzles
- Current phase: Architecture, round 25, step 4 of 5 (Go into detail), part 2 (analysis), open
- Discovery: direction confirmed by owner; target user carried forward as an assumption
- Refinement: approved 2026-12-22, including revision 2; revision 3 added 2026-12-28 at the owner's request, without reopening the phase
- Prototype: closed 2026-12-28 by the owner in round 5 with design A chosen; step 4 (Deepen) skipped by the owner. Rounds 1 and 2 built and tested one design (Parts A and C); three designs were compared in round 4. Part B (categories, speed) not run
- Architecture: restarted from step 1 on 2026-12-29 (round 4), now for multiple users. The round 3 design becomes one of the proposals. Step 1 accepted 2026-12-29; step 2 accepted 2026-12-29; step 3 ended 2026-12-29 with proposal C chosen; step 4 in progress; step 5 not started
- Specification: not started

## Artifacts

- [discovery.md](discovery.md)
- [requirements.md](requirements.md) (approved)
- [prototype-evaluation.md](prototype-evaluation.md) (Part A and C results, Part B plan)
- [design-decision.md](design-decision.md) (design A chosen)
- [architecture.md](architecture.md) (round 25, draft)
- [sync-design.md](sync-design.md) (step 4, part 1, accepted)
- [analysis-speed-test.md](analysis-speed-test.md) (step 4, part 2, run; medium accepted)
- [mistake-categories.md](mistake-categories.md) (step 4, part 2, accepted)
- [category-accuracy-test.md](category-accuracy-test.md) (step 4, part 2, checked by two LLMs, not yet by a person)
- [engine-change.md](engine-change.md) (step 4, part 2, accepted)
- [combining-plan.md](combining-plan.md) (proposed)
- [architecture-proposals.md](architecture-proposals.md) (steps 2 and 3, draft)
- [architecture-round-3.md](architecture-round-3.md), [api-contracts.md](api-contracts.md), [adrs/](adrs/) (round 3 drafts for one player, kept as a proposal)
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

- 2026-12-29, owner, in chat, with `/architect-phase`: "Start again from step 1 with multiple users included. Treat the current architecture as one of the proposals. Keep TypeScript, SQLite, Coolify, Node.js with Hono, and the installable web app as decided." Recorded as five decided stack choices and a scope change. It does not approve the rest of the round 3 design or RI-1 to RI-10.

- 2026-12-29, owner, in chat: "the platform is for multiple user, on each app one user can login and use the app", and the prototype was based on one user "to prototype the one user flow". S1 corrected. Not an instruction to move to step 2.

- 2026-12-29, owner, in chat: "100 users", then "but not at day oen" (day one). Read as the size to grow to; the starting number is not known. Whether sign-up is open or by invitation was not answered.

- 2026-12-29, owner, in chat: "yes, lets move on", in reply to four working assumptions (invitation only; each proposal states its server; the suggested offline behaviour; RI-12 to RI-17 settled in this phase) and moving to step 2. Requirements revision 4 applied. Carried forward: the actual server, the starting number of users, analysis time and accuracy, RI-1 to RI-10.

- 2026-12-29, owner, in chat, step 2: backup clean-up "should happen every week" so that unlinked users' data is deleted from backups (typing corrected). Applied to AC-21 and all three proposals as "gone within 7 days". Step 2 stays open.

- 2026-12-29, owner, in chat, step 2: "Change C", to a central database with the whole journal on the phone and no separate files per user. The first version of C is kept as set aside. No proposal chosen yet.

- 2026-12-29, owner, in chat: "yues decide that, tehn lest move on to 3", in reply to recording the central database with a device copy as decided (ADR-7) and moving to step 3. Carried forward: how much the device keeps, where the engine runs, analysis time, the actual server, RI-1 to RI-10.

- 2026-12-29, owner, in chat: "Choose C", "Record B plus the whole journal on the phone, and detail syncing in step 4". Recorded as ADR-8 and as moving to step 4. The agent had recommended B; no reason given. The choices SY-1 to SY-5 in sync-design.md are proposed, not approved.

- 2026-12-29, owner, in chat, after discussing a later stage for the full journal copy: "ok i chnaged my mind l;ets have it now". Recorded as the full copy in the first version; S2 and AC-27 applied. SY-1 to SY-5 not answered.

- 2026-12-29, owner, in chat: SY-1, SY-3, SY-4 and SY-5 accepted; SY-4 with results synced when back online. At most two devices per user. For SY-2 the owner preferred that one device waits or the latest wins; waiting cannot work offline, so latest wins was recorded.

- 2026-12-29, owner, in chat: "Accept, go to analysis", covering all sync rules, and asking for a speed test plan to approve with "no download yet".

- 2026-12-29, owner, in chat: approved the speed test plan and its downloads, to start only after giving a username ("I download nothing until I have it").

- 2026-12-29: speed test run with 20 public Lichess games from a username the owner gave in chat. Medium proposed; no decision yet.

- 2026-12-29, owner, in chat: "Accept medium", then to start on mistake categories. Medium is the engine level. The rules in mistake-categories.md are proposed, not approved.

- 2026-12-29, owner, in chat, after asking whether opening and endgame are mistake categories: "so rename it to sth luke it happend at opening or endgame". Recorded as a separate "when it happened" label on every mistake; requirements revision 6. The other category rules, including "Allowed a tactic", were not answered.

- 2026-12-29, owner, in chat: "Accept all", covering every rule in mistake-categories.md, and asking for an accuracy test plan with "no downloads yet". Settles RI-4, RI-5 and RI-9; requirements revision 7.

- 2026-12-29, owner, in chat: "Start with 50", approving the downloads (Stockfish 19, chess.js, up to 60 public Lichess games) and labelling 50 mistakes for a rough answer.

- 2026-12-29, owner, in chat, on the two versions: "oen user get the app, which is me, i have access to app, then i invite others, others can also invite others"; "Missing a mate while still winning, is still a mistake"; "Unlinking a username,Asks whether to keep or remove its games"; "opening is usually the first 10 to 15"; "Engine level medium". Applied as requirements revision 8. Signing in by emailed link and the category "Lost a pawn" were not answered.

- 2026-12-29, owner, in chat: asked "why Lost a pawn shoudl be actegory but Lost a rock not", then "ok add it" to counting pawns under "Hanging piece" instead of a separate category. Requirements revision 9. Signing in by emailed link is recommended, not answered.

- 2026-12-29, owner, in chat: "Use emailed links", for signing in, knowing that the app will need an email-sending service. Requirements revision 10. Details follow in part 5.

- 2026-12-29, owner, in chat: gave the 50 test mistakes to two other LLMs, pasted their answers, and asked to "document that it was checked by another llm". Same answer as the app: 38 of 50, and 31 of 50 after six clear errors were corrected. This is a second opinion, not the check by a person that AC-5 asks for. See [category-accuracy-test.md](category-accuracy-test.md).

- 2026-12-29, owner, in chat: "as lalbeling as an open risk though". Read as going on with part 2 while labelling by a person stays an open risk.

- 2026-12-29, owner, in chat: "Accept option D", for engine-change.md, then to be shown how to combine the two folders. Part 2 is finished.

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

- **Two versions of this project exist.** The main project folder holds uncommitted work from other sessions, with different decisions (found 2026-12-29, see below). Seven differences are decided; how to combine the files is open
- Which server runs Coolify (processor, cores, memory, other apps, monthly limit)
- Later, in step 4: RI-1 to RI-3, RI-6 to RI-8 and RI-10 in architecture-round-3.md

## Differences from the main project folder (read 2026-12-29, nothing changed there)

| Topic | Result | Main folder still says |
| --- | --- | --- |
| Inviting | **Decided:** owner first, then every user can invite others | The same |
| Unlinking a username | **Decided:** asks whether to keep or remove its games | Removes everything |
| Missing a mate while still winning | **Decided:** still a mistake (mate in 3 or fewer) | The same |
| Opening | **Decided:** usually the first 10 to 15 moves; exact rule taken from the main folder, where the owner agreed it on 2026-12-28 | The same |
| Engine level | **Decided:** medium | 100,000 and 500,000 nodes, the same as light |
| Signing in | **Decided:** emailed link. The library is open (part 5) | Emailed link; Better Auth proposed |
| Category "Lost a pawn" | **Decided:** no separate category; pawns count under "Hanging piece" | A separate category |
| Architecture | **Open:** how to combine the files. Here: restarted, proposal C, step 4 | Round 3 design approved, reopened for the tech stack only; a draft specification exists |

## Next action

Part 2 is finished. Owner approves or changes combining-plan.md. After the two folders are combined, part 3 (queue and engine workers) starts. Labelling by a person stays an open risk.

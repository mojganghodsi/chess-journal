# /architect-phase — Architect

## Inputs
Approved requirements and selected design or skip rationale.

## Routing
architect; model-the-domain; api-and-interface-design; documentation-and-adrs; arena (conditional); doubt-driven-development (conditional)

## Execution
Work the way an engineering team would: propose whole solutions, test them against what the product must do, then go into detail. Five steps, each of which can take several rounds. Stop for the user after every round, and start the next step only when the user agrees to it.

1. **Understand.** From the approved requirements and design, list the main processes end to end, the likely bottlenecks (with numbers where known), and the user's constraints and preferences. Ask about missing facts that would change the design, such as number of users, budget or hosting. The user confirms the list.
2. **Propose.** Present two or three complete solutions that differ in shape, not only in tools. Each has a diagram, main parts and their responsibilities, where data lives, the tech stack, and how it handles each bottleneck. The stack belongs to the proposal; it is not chosen separately. Prefer separate software-architect agents working independently, one per proposal; if unavailable, say so.
3. **Compare.** Run every main process through every proposal, step by step: what is slow, what can fail, what it costs, how hard it is to build and run. Show the result side by side and recommend one. The user picks, mixes or asks for new proposals.
4. **Go into detail.** Take the chosen solution one part at a time, riskiest first. For each part, and each choice or tool in it: the alternatives, trade-offs, edge cases and why the choice wins. Cover its data, contracts, failure behaviour, security and running it, where relevant. Group minor choices into one list to accept or change.
5. **Prove it.** Run every main process and its edge cases through the finished design again. Each bottleneck needs a measurement or a small disposable test; otherwise list it as an open risk. Agree a test with the user before building it. Then ask an independent reviewer to try to break the design, and reconcile the findings with the user.

Rules:
- The agent recommends; only the user chooses a proposal, a stack choice or a deferral. A choice the agent made alone stays "proposed".
- Only the user can agree to fewer than two proposals or to skip a step. Propose it with a reason and wait.
- If a detail breaks a main process, go back to the proposal and say so. Do not patch around it.
- The user's stated preferences, limits and existing codebase are constraints, not open choices.
- Check current versions, licences and prices, or mark them unverified. Never present an estimate as a measurement.
- Keep rejected proposals, with the user's reason. Record an ADR for each choice that is costly to reverse.
- When architecture is reopened for one topic, start at the step it affects, keep the rest approved, and still run step 5 for the processes it touches.
- Resolve requirement impacts with the user; follow "Phase loop" on changing earlier artifacts.

## Loop
Follow "Phase loop" in AGENTS.md. Each round: say which step you are in, show what changed, undecided choices and open risks, then stop. Picking a proposal leads to Go into detail, not to the specification. Here "next step" means the next of the five steps; only after Prove it does it mean leaving the phase. Do not start the specification.

## Output
architecture.md; architecture-proposals.md (all proposals and the comparison); api-contracts.md if relevant; adrs/

## Exit criteria
The user explicitly says to move on, with a chosen solution, every main process walked through the final design, every bottleneck measured or listed as an open risk, and every stack choice decided or explicitly deferred by the user. If they move on with choices undecided or steps not done, list them and ask whether to accept the recommendations, defer or stay.

Read AGENTS.md. Use relevant templates. Record skipped steps, evidence and approval status, and never fabricate tool support. Do not implement production code or make irreversible changes.

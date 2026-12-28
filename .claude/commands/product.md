# /product — Product orchestrator

## Inputs
Existing initiative folder or initial idea.

## Routing
Read initiative.md and existing artifacts; resume the open phase at its current round, or choose the smallest applicable starting phase.

## Execution
Run one phase at a time, in the order discover → refine → prototype → architect → spec, as needed. Read that phase's command file and follow it. Resume approved phases without repeating them. Propose skips with a written rationale (e.g. existing approved design) and let the user confirm. Keep main session as orchestrator. Use temporary reviewers or Arena candidates only when the phase calls for them. If a later phase reveals a changed assumption, follow "Phase loop" on changing earlier artifacts.

## Loop
Follow "Phase loop" in AGENTS.md. Typing /product does not move past an open phase, and one instruction to move on advances one phase only, unless the user names a later one.

## Output
Maintain initiative.md with phase status and round, approval evidence, links, decisions, uncertainties and next action.

## Exit criteria
Approved final specification. Otherwise stop inside the open phase and wait for the user; no implementation.

Read AGENTS.md. Use relevant templates. Record skipped steps, evidence and approval status, and never fabricate tool support. Do not implement production code or make irreversible changes.

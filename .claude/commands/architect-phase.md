# /architect-phase — Architect

## Inputs
Approved requirements and selected design or skip rationale.

## Routing
architect; model-the-domain; api-and-interface-design; documentation-and-adrs; arena (conditional); doubt-driven-development (conditional)

## Execution
Delegate to software architect for nontrivial design; main session retains ownership. Read repository context, map invariants and contracts, compare structures. Use Arena for unresolved competing architectures and an independent critic for material risks where possible. Record ADRs and resolve requirement impacts with user.

## Loop
Follow "Phase loop" in AGENTS.md. Each round: update the design, show changed decisions, trade-offs and open risks, then stop. Do not start the specification.

## Output
architecture.md; api-contracts.md if relevant; adrs/

## Exit criteria
The user explicitly says to move on, with a traceable technical design and any open risks listed.

Read AGENTS.md. Use relevant templates. Record skipped steps, evidence and approval status, and never fabricate tool support. Do not implement production code or make irreversible changes.

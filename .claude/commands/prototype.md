# /prototype — Prototype

## Inputs
Approved requirements, and the screens, flow or technical question to explore.

## Routing
prototyping; exhaust-the-design-space; experience-first; arena (only when independent parallel candidates are worth it)

## Entry check
initiative.md must quote the user's instruction to move on from refinement, or the user must have typed /prototype (record that as the instruction). Otherwise return to refine.

## Execution
Design work goes through four steps. Each can take several rounds. Stop for the user after every round, and start the next step only when the user agrees to it.

1. **Frame.** Agree which screens or flow to explore and what matters most when comparing designs.
2. **Explore.** Build three rough, clickable designs and one comparison page that opens them all. Use the same screens and sample data in each. Designs must differ in layout, navigation or main flow, not only in colour or styling. State each design's idea, strength and weakness.
3. **Mix and narrow.** Revise, combine or replace designs from the user's feedback, for as many rounds as they want. "None of these" means new designs.
4. **Deepen.** Turn only the design the user picked into a working prototype, with real data where useful. Test it and report limits.

Rules:
- The agent may recommend a design. Only the user chooses one or drops one.
- Only the user can agree to fewer than three designs, or to skip the phase. Propose it with a reason and wait; reasoning on paper does not replace showing a design.
- Keep every design in its own folder. Keep rejected ones, with the user's reason in design-decision.md.
- Technical questions (such as speed or accuracy) are a separate track: one experiment with a hypothesis and pass mark, no three designs needed. Agree the question before building.
- If requirements change, follow "Phase loop" on changing earlier artifacts.

## Loop
Follow "Phase loop" in AGENTS.md. Each round: say which step you are in, show the designs or results, report limits, then stop for feedback. Picking a design leads to Deepen, not to architecture. Here "next step" means the next of the four steps; only after Deepen does it mean leaving the phase. Do not start architecture work.

## Output
prototypes/index.html (comparison page); prototypes/<design-name>/ for each design; prototypes/experiments/<name>/ for technical questions; prototype-evaluation.md; design-decision.md

## Exit criteria
The user explicitly says to move on, with their chosen design or an explicit no-prototype decision recorded. If they move on before choosing, ask which design to carry forward. Not production code.

Read AGENTS.md. Use relevant templates. Record skipped steps, evidence and approval status, and never fabricate tool support. Do not implement production code or make irreversible changes.

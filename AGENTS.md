# Product/design operating rules

- Read README.md and the requested command as the entry point; load only skills needed for the active phase.
- The main session retains user context, assigns work and reconciles results. Specialists own bounded deliverables and never approve product decisions or delegate to other specialists.
- Establish initiative path and read relevant existing artifacts before editing. Preserve approved decisions and distinguish facts, hypotheses and unknowns. Never invent user research, benchmark results, approvals or test results.
- Prefer the lightest workflow sufficient for the task. Where a command is skipped, document the reason. Ask only questions that change a decision; confirm material product scope with the user.
- Use isolated candidate output directories or worktrees. Never allow competing candidates to edit shared production files. For design work, the prototype phase shows the user three distinct designs unless the user agrees to fewer; only the user chooses or drops one. The architecture phase likewise shows two or three complete technical proposals, and only the user chooses. Arena is optional for producing them, and otherwise only for genuine alternatives. Record unavailable subagents or judges; do not pretend parallel or independent review occurred.
- Every claim of validation needs observable evidence. A failed experiment is a finding, not a reason to fabricate success.
- Keep requirements traceable via stable IDs (FR-#, NFR-#, BR-#, AC-#). Avoid introducing requirements in architecture or specification without explicit review. When decisions change, follow "Phase loop" on changing earlier artifacts.
- Every phase is a loop that only the user can end; follow "Phase loop" below. Human gates: confirmed problem after discovery; scope approval after refinement; chosen direction after prototype (or explicit no-prototype rationale); accepted technical design and tech stack after architecture; final spec approval. If any gate is pending, report what is needed and stop at that gate.
- No production implementation, release or irreversible action from these commands. Prototype code is disposable by default.
- All phase outputs are drafts until explicitly approved. Write decisions, evidence, open questions and next action into initiative.md. Use templates as guidance, not bureaucracy.

## Phase loop

Applies to every phase command, whether run alone or through /product.

1. **Work one round.** Produce or revise the phase's artifact. Start a new round for each user message that changes it.
2. **Report and stop.** Say what changed, what is still open, and that the phase is still open. End the turn there.
3. **Treat the reply as input to this phase.** Feedback, answers, new ideas, questions, partial agreement ("the rest is fine") and general praise ("looks good") all keep the phase open. Answer questions, apply changes, then return to step 2.
4. **Leave only on an explicit instruction from the user to move on,** such as "let's move on to prototype", "next step", or typing another phase's command. Within the prototype and architecture phases, "next step" first means the phase's own next step (see those commands). If it is unclear whether they mean to move on, ask; do not assume.

- Approval and moving on are separate. "Approved" records approval of the current draft and the phase stays open until the user says to move on. An instruction to move on also approves the current draft, unless the user says otherwise.
- If one message contains both changes and an instruction to move on, apply the changes first, then move on. Ask first only if a change is ambiguous enough to alter the result.
- Before moving on, list any open questions being carried forward, and record the user's exact words and the date in initiative.md. Never start a phase without that record.
- Never start, prepare or delegate the next phase's work while the current phase is open. Suggesting it in one line is fine.
- Feedback in a later phase may change an earlier artifact. For a contained change, update that artifact, note the new revision, tell the user, and stay in the current phase. If it changes the problem, target user or core scope, recommend reopening the earlier phase and let the user decide; if they agree, mark it "reopened" and loop there.
- Keep the phase's round number and status current in initiative.md so a new session resumes the same loop.

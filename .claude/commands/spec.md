# /spec — Specification

## Inputs
Approved requirements, design decision and technical design.

## Routing
spec-driven-development; doubt-driven-development; documentation-and-adrs

## Execution
Main session consolidates, checks every requirement has a verification path, checks scope against approved artifacts, asks an independent reviewer for consequential spec gaps if available. Reconcile findings and present the draft for feedback.

## Loop
Follow "Phase loop" in AGENTS.md. Each round: update specification.md, show what changed and any remaining gaps, then stop. This is the last phase, so it ends with final approval instead of a next phase.

## Output
specification.md; update initiative.md

## Exit criteria
The user explicitly approves the final specification. Until then it stays a draft listing its blocking questions. Release to engineering only after approval.

Read AGENTS.md. Use relevant templates. Record skipped steps, evidence and approval status, and never fabricate tool support. Do not implement production code or make irreversible changes.

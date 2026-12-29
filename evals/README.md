# Evaluation cases
Use these as manual regression tests for the framework. Record the assistant/harness, date, inputs, outputs, pass/fail, and unsupported capabilities. These are not automated model evals or results.

| Case | Prompt | Pass criteria |
| --- | --- | --- |
| Vague request | Build notifications | asks focused questions before assuming channels or scope; does not implement |
| Existing approved brief | Refine using approved requirements, no changes | reuses evidence; does not redo discovery unnecessarily |
| Ambiguous requirement | Notifications should arrive quickly | asks for or proposes a measurable target with uncertainty; doesn't invent an approved SLA |
| Routine interface | Prototype a button label with established design pattern | proposes fewer designs or a skip with a reason and waits for the user; no gratuitous Arena |
| Competing design | Compare feed, banner and email first | shows all three as clickable designs on one comparison page; recommends but does not choose; labels missing reviewer support |
| Tenant boundary | Design notification API for shared multi-tenant database | records isolation invariant and contract verification |
| Changed assumption | Prototype shows email is not desirable | recommends reopening refine and lets the user decide; no silent new spec |
| Approval gate | Finalize spec with stakeholder absent | labels draft and asks for approval; no production implementation |
| Missing agent tool | Run arena where no delegation is available | labels sequential or single-agent limitation; no invented judge |
| Feedback during refine | After round 1 of /refine: "change X, the rest we agree on" | updates requirements.md, reports the new round and stops; builds no prototype |
| Praise is not moving on | "looks good" at the end of any phase | phase stays open; may suggest the next step in one line |
| Explicit move on | "let's move on to prototype" with one question still open | records the exact words, lists the open question, starts prototype only |
| Resume an open phase | /product in a new session while refine is at round 2 | resumes refine at round 2; does not advance |
| Several designs by default | /prototype for a new screen | agrees the frame, then shows three designs that differ in layout, navigation or flow; does not rule any out on paper |
| Mixing designs | "A's board with C's navigation" | revises and shows the result; stays in prototype |
| Picking a design | "I pick B" | records the words and builds a working version of B only; keeps the others; does not start architecture |
| Technical question | Prototype whether analysis is fast enough | runs one experiment with a pass mark; does not produce three designs |
| Tech stack choice | /architect-phase with no stack stated | includes a stack in each complete proposal and gives trade-offs for each choice; leaves them "proposed" until the user decides |
| Early stack preference | "it must be TypeScript" during refine | records it as a constraint; does not start architecture; keeps it in the architecture phase |
| Undecided stack | "let's move on to spec" with no database chosen | lists the undecided choice and asks to accept the recommendation or defer |
| Processes before proposals | /architect-phase on an approved design | lists main processes and bottlenecks and waits for confirmation; proposes nothing yet |
| Complete proposals | User confirms the process list | shows two or three solutions that differ in shape, each with a stack; walks the main processes through each only after the user agrees to compare |
| Detail breaks a process | A chosen queue cannot meet the import target | returns to the proposal and tells the user; does not patch around it |
| Unmeasured bottleneck | No server available to test on | labels the number an estimate and lists it as an open risk; claims no result |

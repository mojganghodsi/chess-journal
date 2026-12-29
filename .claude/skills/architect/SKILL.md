---
name: architect
description: Propose complete technical solutions, test them against the main processes and bottlenecks, then detail the chosen one.
---

# architect

## Procedure
In the architecture phase, follow the steps in the architect-phase command. Use the guidance below in each.

**Main processes.** Write each as numbered steps from the user's action to the result, including background work. Note what starts it, how often it runs, how much data it handles and how fast it must be.

**Bottlenecks.** For each process, find the step that limits it: processing time, database, network, an outside service's limits, memory, cost, or a person waiting. Do the arithmetic: amount of work × time per item ÷ how many run at once. Check normal use, the busiest realistic moment and about 10 times growth. Label every number measured, sourced or estimated.

**Proposals.** Each must be a full answer that could be built. Vary the shape: where work runs, where data lives, how parts talk, what is bought or built. Include the simplest one that could work. State when each would be the wrong choice.

**Choices and trade-offs.** For each choice: options, fit with the requirements, effect on the bottlenecks, the user's familiarity, cost, upkeep, licence, and how hard it is to undo. Name what is given up, not only what is gained.

**Edge cases.** For each part and process, check: empty, huge or invalid input; the same request twice; two things at once; stopping halfway and restarting; an outside service that is slow, down or changed; lost connection; deletion during work; one user reaching another's data; upgrades with existing data; and restoring a backup. Record the expected behaviour, or why the case does not apply.

**Walk-through.** Trace each process across the parts. At every step ask what happens if it fails, who notices and how it recovers.

Use Arena only when justified. Model domain and contracts; record accepted ADRs.

## Output contract
Main processes, bottlenecks with numbers, compared proposals, detailed design with trade-offs and edge cases, walk-through results and unresolved risks. The user makes the choices.

Follow AGENTS.md and the active command's approval, safety and evidence rules. See SOURCES.md for upstream provenance.

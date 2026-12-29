# Product design decision

Status: Design A (Tabs) chosen by the owner on 2026-12-28 after comparing three designs, and carried into architecture when the owner typed `/architect-phase`.

## Round 5: design A chosen (2026-12-28)

Three designs were shown side by side. The owner chose **A. Tabs**: "A is better". The agent had recommended a mix of B and C.

| Design | Outcome | Owner's reason |
| --- | --- | --- |
| A. Tabs | Chosen | Not given beyond "better" |
| B. One at a time | Not chosen; deleted 2026-12-29, in git history | Not given |
| C. Topics | Not chosen; deleted 2026-12-29, in git history | Not given |

In Progress, each weakness also opens the games behind it. The agent proposed this from C; AC-6 already requires the link to games, so it is part of design A. The mini-board strip from C is not included.

**Update, 2026-12-29 (round 6):** design A was made to work with real games. At the owner's request ("remove all the old prototypes"), designs B and C, the design A mockup and the first prototype were deleted. They remain in git history at commit `dfb23ac`.

## Earlier decision (rounds 1 and 2): decision and requirements IDs

One review screen: the board, then the selected mistake and mistake list below it. On wide screens they sit side by side. Practice is a separate, single-position screen. Covers FR-4, FR-9, FR-10, FR-12 and BR-9.

## Alternatives and evidence

| Direction | Trade-off |
| --- | --- |
| **Board with mistake list (built)** | Full game context, and quick jumps to what matters |
| Mistake cards only | Faster, but loses the whole-game replay the owner asked for |
| Plain move-by-move replay | Simple, but the player must hunt for mistakes |

Only the first was built. The owner's request for a replayable board with all mistakes ruled out the others, so Arena was skipped. The comparison is reasoning, not test evidence.

## Chosen direction and consequences

Phone-first direction set by the owner on 2026-12-22: bottom tabs, full-width board with the mistake below it, pieces moved by drag or tap, and import showing only a count.

## Open assumptions and follow-ups

- Is the flow clear, and does the optional note feel worth using?
- Should older mistakes drop out of the practice line?

## Owner approval or skip rationale

The owner typed `/architect-phase` on 2026-12-28 without further changes. Under the phase loop, moving on approves the current draft.

**Note, 2026-12-28:** the prototypes show Opening and Endgame as mistake types. The owner corrected this: they are phases (BR-13). The disposable prototypes were not changed; the built app follows requirements.md.

**Note, 2026-12-29:** the owner removed the "Work on next" box from Home.

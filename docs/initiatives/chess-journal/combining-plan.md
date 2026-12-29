# Combining the two folders

Status: **Approved by the owner on 2026-12-29 ("Save and combine").** Done: the owner reviewed it and said "bring it in" the same day.

- **Main folder:** `chess-journal`, branch `main`, with uncommitted work from other sessions (last change 29 December, 17:58).
- **This folder:** the worktree of this session, branch `claude/architecture-phase-restart-f0a9be`, also uncommitted. It started two commits before the current `main`.

**Rule:** the owner's newest decision wins. Nothing the owner decided in only one folder is lost.

## What to keep

| Part | Take from | Notes |
| --- | --- | --- |
| Commands, AGENTS.md, README, templates, skills | Main | This session already followed the new five-step architecture command |
| Working prototype, its evaluation, design decision | Main | The old mock-ups stay deleted |
| Architecture: step record, proposals, C, syncing, analysis | This folder | The main folder's version becomes `architecture-round-3.md`, because it holds agreed rules that parts 6 and 7 need |
| Requirements | Both, merged by hand | See below |
| Decision records (ADRs) | Both | Numbers 7 and 8 are used twice. The ones from here become 10 and 11 |
| Specification | Main | A paused draft, older than the new architecture. Marked as such |
| Decision log (initiative.md) and process journal | Both, in time order | |
| Speed tests | Both | Two tests with different games; medium stays chosen |
| Raw test data (`experiments/types/*.json`), labelling handout | Neither goes to GitHub | The repository is **public**, and the game numbers lead to the owner's Lichess account |

## Requirements

**Already settled in the main folder, so they need no new decision here:**

- RI-1 to RI-10, including the practice order, what counts as time trouble, difficult good moves, and when progress labels change. This shortens part 7.
- Progress periods of 30 days, 3 months or 6 months; the pawn promotion choice; a Lichess puzzle returns only after a fail; no "Work on next" on Home.
- Users can delete their own account; there is no administrator.

**Newer decisions from this folder that replace the main folder's:**

- Unlinking asks whether to keep or remove the games.
- ~~Pawns count under "Hanging piece".~~ Corrected by the owner afterwards: "Lost a pawn" is its own category, as in the main folder.
- Medium engine level; the whole journal on the phone; at most two devices; backup clean-up within 7 days; growing to about 100 users.

**Clashes to raise in their own part, not now:**

| Topic | Main folder | This folder | Part |
| --- | --- | --- | --- |
| Number of accounts | At most 10, as a server setting (never confirmed) | About 100, not on the first day | 5. Suggestion: keep the setting, start at 10, raise it later |
| Removing a user | No administrator | The operator can remove a user | 5 |
| Share of "Other" | At most 40% | The app gave 42% in the 50-mistake sample | 7, with the open labelling risk |
| Screens, database library, test tools, sign-in library | React with Vite, Drizzle, Vitest and Playwright, Better Auth: proposed | Not chosen | 4 and 5 |

## Steps

1. **Save both as they are.** One commit on a new branch with the main folder's work, one commit on this session's branch. Raw test data and the handout are left out.
2. **Combine on this session's branch.** The main folder stays untouched.
3. **Check:** links, duplicate numbers, every owner decision from both logs present, and the prototype files identical to the main folder's.
4. **The owner reviews** the result.
5. **Bring it into the main folder,** only after a separate yes. Nothing is pushed to GitHub without another yes, because pushing makes it public.

No other session should work in the main folder between steps 1 and 5.

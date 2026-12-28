# Discovery

Status: direction confirmed by the owner through feature decisions on 2026-12-22; target user still an assumption.

## Problem and target users

**From the owner's request:** players finish games on Chess.com or Lichess, but what each game reveals about their play is not kept. They want mistakes, weaknesses, strengths and frequent mistakes saved per game, progress or regression visible at any time, and puzzles suggested for what they still do not understand.

**Target user:** unknown (Q1).

## Current behavior and pain

- Hypothesis: single-game review shows what went wrong once, but not whether it keeps happening.
- Hypothesis: puzzle practice is usually unrelated to the player's own mistakes.
- No user interviews or usage data exist. The owner's request is the only user evidence.

## Evidence (source and limitations)

### Observed directly, 2026-12-22

| Finding | Source | Consequence |
| --- | --- | --- |
| Chess.com serves public games by username in monthly archives, with PGN, ratings and time class. The sampled PGN had move clocks. No login used. | Live `api.chess.com/pub` calls | Import by username is feasible |
| Some Chess.com games carry overall accuracy. No move-by-move evaluation appeared in the one game inspected. | Same | Plan on running our own engine |
| Lichess serves public games by username, with no login used. | Live `lichess.org/api/games/user` calls | Import by username is feasible |
| Lichess returned 404 to curl's default client name and succeeded with a custom one. Its source wraps this route in `NoCrawlers`. | Live calls; lila `Game.scala` | The importer must identify itself |
| Lichess documents 25 games/second anonymously and a `since` filter. | Lichess API spec | Incremental sync is feasible |
| Lichess offers 6,217,718 puzzles with ratings and themes. The database page shows a CC0 licence. | database.lichess.org | Candidate puzzle source; confirm licence coverage |

### Secondary, from search summaries (not independently verified)

- Chess.com says serial requests should avoid rate limits, parallel ones may get a 429, and use must not copy its features or IP. Read the actual terms before any public release.
- Similar products advertise game import plus weakness-based training: Aimchess, Knightly Chess, Chessy, Chessiro. The core idea is therefore not unique. Their quality was not tested.

## Desired outcome

A player can answer three questions: What do I keep getting wrong? Am I improving at it? What should I practise next?

## Alternatives considered

| Approach | Value | Main risk |
| --- | --- | --- |
| Do nothing; use an existing product | Immediate | May not provide the journal and history wanted; untested |
| Import and per-game analysis only | Low effort | Misses the progress and practice goals |
| **Full loop, narrow: import, analyse, track a few mistake categories, suggest puzzles (recommended)** | Tests the whole idea | Depends on reliable categorisation |
| Full AI coach with explanations | Richest | Largest scope; explanations can be wrong |

## Engine options (checked 2026-12-22)

| Option | What it is | Limits | Fit |
| --- | --- | --- | --- |
| **Self-hosted Stockfish 19 (recommended)** | Native engine run by our own background worker; free, GPL-3.0 | We pay for and run the compute | Best: automatic daily analysis, consistent settings, no third-party quota |
| Stockfish.js 19 in the browser | WebAssembly build; lite version is about 1.7 MB; GPL-3.0 | Uses the player's device and needs the page open; lite is weaker than full | Good for live "what if" exploration, or a no-server version |
| Lichess cloud evaluation API | Cached evaluations, about 320 million positions | Returns 404 for uncached positions; documented for "a few positions here and there" | Optional opening shortcut only |
| chess-api.com | Free hosted Stockfish 19 | Free tier: depth 18 and 100 ms per position maximum | Throwaway experiments only |
| stockfish.online | Free hosted Stockfish 17.1 | Depth below 16; its page mentions downtime | Throwaway experiments only |
| Lc0 | Neural-network engine, GPL-3.0 | Generally wants a GPU | Not needed |
| Maia | Predicts human moves by level, GPL-3.0 | Not a judge of the best move | Later addition alongside Stockfish |

Notes:

- Free APIs take one position per request. A 40-move game has about 80 positions, so they are a fragile base for daily analysis.
- Proposed method: a fast pass over every position, then a deeper pass on suspected mistakes. Use a fixed node budget and record engine version and settings, otherwise progress charts could shift because the engine changed.
- Unknown: time and cost per game. **No benchmark has been run**; Stockfish is not installed on this machine.
- Licensing, to verify before release: shipping Stockfish.js to browsers distributes GPL code. The Lichess puzzle tagger (`ornicar/lichess-puzzler`) is AGPL-3.0, which can require publishing source for a network service that uses a modified version. python-chess is GPL-3.0.

## Feature options

These are proposals, not validated user needs. Web searches found little direct evidence of what players want from progress tracking.

| Feature | Player question answered | Suggested timing |
| --- | --- | --- |
| Import, analysis, mistake categories, trends, matched puzzles | The original request | First version |
| **Retry my mistakes:** replay the exact position you got wrong, repeated at growing intervals | Have I really learned this? | First version |
| **"What were you thinking?" note:** one tap (didn't see it / misjudged / rushed / forgot the opening) plus optional text | Why did I go wrong? | First version |
| **Clock insights:** mistakes made in time trouble or moved too fast | Is it chess or time management? | First version |
| Weekly focus: one weakness, a small puzzle set, then a check against later games | Did practice transfer to real games? | Next |
| Opening report: where you leave good lines and how those games end | Which openings cost me points? | Next |
| Winning-position conversion and defence of worse positions | Do I throw games away? | Next |
| Strengths and milestones | What am I good at? | Basic strengths first; milestones next |
| Level-aware mistakes using Maia | Would players at my level find this move? | Later |
| Plain-language explanations from an AI model, limited to engine-checked facts | Explain it like a coach | Later; accuracy risk |
| Coach sharing, tilt and time-of-day patterns | Various | Later |

The one-tap note also reduces the highest risk below: the engine cannot know why a mistake happened, but the player often does.

## Assumptions and questions

**Highest risk:** an engine reports that a move lost value, not *why*. Turning that into "you miss forks" needs classification rules, and their accuracy is unproven. This is the leading prototype candidate.

- A1: "daily games" means every game played each day, not only the "Daily" correspondence format.
- A2: trends need enough games per category, and comparison within similar time controls, to be meaningful.
- A3: a repeated mistake is a proxy for "does not understand"; it is not proof.
- **Q1 (blocking): who is the first version for?** Decides accounts, hosting, engine cost, privacy and how far platform terms matter.
- Q2: where should it run (web, desktop, mobile)? Depends on Q1. The owner said they want to host an engine or use a free one (2026-12-22).
- Q4: is the proposed first-version feature set right?
- Q3: should puzzles come from the player's own mistakes, the Lichess set, or both? Suggested: both.

## Confirmation status

Owner decisions, 2026-12-22 (chat):

- Self-hosted Stockfish 19 is the analysis engine ("I think I will").
- Puzzles come from both the player's own mistakes and different positions on the same theme (resolves Q3).
- One-tap reflection and a short note are wanted, but must be optional.
- Clock insights are wanted.
- A later coach will use games, notes and puzzle results. It is not in the first version.

Q4 is resolved by the above. Q1 (target user) was not answered; refinement proceeds on the assumption of a single player, the owner, stated for approval in requirements.md. Q2 (platform) is likewise assumed to be a web app.

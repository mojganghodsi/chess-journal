# Analysis speed test

Status: **RUN on 2026-12-29** on an Apple M3 Mac, after the owner's approval. Results first, then the plan as approved. **Medium accepted by the owner on 2026-12-29.** Covers FR-3, NFR-3, BR-1, BR-2, AC-16 and bottleneck B1.

## Results

20 public Lichess games from the owner's account, 1,520 half-moves. Stockfish 19, one thread, 64 MB engine memory setting.

### Time, scaled to a 40-move game

| Level | Games timed alone | Typical | Slowest |
| --- | --- | --- | --- |
| Light | 20 | 15 s | 27 s |
| Medium | 5 | 48 s | 79 s |
| Thorough | 3 | 186 s | 254 s |

- About 22% of positions needed the second pass.
- With four games at once, each took 28% longer (same five games).
- Up to 367 MB of memory per engine.
- Medium gave identical losses for the same five games when run again.

### Mistakes found

Deep check of 150 random moves: 15 real mistakes or blunders. **All three levels found all 15.** With only 15, the true rate could still be as low as about 80%. Light and medium each reported 2 that the deep check put just below the limit; thorough 1.

Light and medium agreed on 200 mistakes in the 20 games and disagreed on 34 moves. All 34 were then checked deeply (added to the plan during the run):

| | Light | Medium |
| --- | --- | --- |
| Real mistakes missed, of the 11 real ones among the 34 | 5 | 6 |
| False mistakes reported | 19 | 4 |
| False share of everything reported | 19 of 225, about 8% | 4 of 209, about 2% |

Most false ones were near misses (true loss 8 to 10 points), but some were as low as 1 to 5. The last row assumes that the 200 agreed mistakes are real; they were not all checked. Mistakes missed by both levels would not show here.

### Chosen level: medium (accepted by the owner, 2026-12-29)

Under the agreed rule (lightest level that finds 90%), **light passes**. Medium was recommended and accepted instead, because it finds as many and reports far fewer false mistakes, which would otherwise become journal entries and puzzles. It costs about three times as much engine time.

| With medium, at this Mac's speed | Arithmetic |
| --- | --- |
| 100 users, everyday plus 5 joining a week | 5.9 core-hours a day |
| One new user's 200 games of 40 moves, one core | 2.7 hours |
| Analyse 129,500 games again, two cores | 36 days |

If the server is half as fast, these double and a game takes about 1.6 minutes, still inside 5.

### Differences from the plan

- Medium was timed alone on 5 games and thorough on 3, to stay within the hour. Medium's mistakes come from all 20 games, run four at a time; thorough's from the 150 sample moves only.
- A first trial was disturbed when the Mac slept. It was not used.
- Total time was about 37 minutes. The Mac was in normal use and on battery at the start.
- Not tested: the real server, categories, and the extra work of the detectors.

Stockfish, the games and the raw data were deleted after the run.

## Questions

1. How long does one game take, at three levels of thoroughness?
2. How many real mistakes does each level miss?
3. How much slower is each game when four are analysed at once?
4. How much memory does each engine use?

The answers decide the engine settings, the server size, and whether the 5-minute promise (NFR-3) can stay.

## What is needed

| Item | Detail |
| --- | --- |
| Stockfish 19 for macOS | `stockfish-macos-universal.tar.gz`, 82.3 MB, from the [official release page](https://github.com/official-stockfish/Stockfish/releases/tag/sf_19). Free, GPL-3.0. Its published checksum is compared before it is opened |
| 20 games | Standard games of about 30 to 50 moves, from a public username the owner gives, or PGN files |
| chess.js 1.4.0 | Small chess rules package from npm, BSD-2-Clause |
| This Mac | Apple M3, 4 fast and 4 efficient cores, 24 GB memory |

Everything goes in a temporary folder outside the project. Afterwards, Stockfish and the games are deleted; only the figures are kept here. Nothing is installed on the system.

## Steps

1. Download, compare the checksum, and run Stockfish's own built-in speed check.
2. Analyse the same 20 games at each level, one at a time, with one engine thread and memory cleared before each game.

| Level | First pass, every position | Second pass, important positions |
| --- | --- | --- |
| Light | 100,000 nodes, 2 best moves | 500,000 nodes, 4 best moves |
| Medium | 300,000 nodes, 2 best moves | 1,500,000 nodes, 4 best moves |
| Thorough | 1,000,000 nodes, 2 best moves | 5,000,000 nodes, 4 best moves |

A node is one position the engine looks at. "Important" means that a move lost about 7 points of winning chance or more, or that one move was clearly better than all others.

3. Repeat the medium level with four games at once.
4. Pick 150 random moves and analyse them at 10,000,000 nodes. Treat that as the best available answer, and count the mistakes each level missed or invented.

The run stops after 60 minutes, even if it is unfinished, and reports what it has.

## How the result will be used

| Time per 40-move game | Meaning |
| --- | --- |
| Up to 1 minute | One engine core covers 100 users on average |
| 1 to 5 minutes | One to two busy cores at 100 users; plan two or three |
| Over 5 minutes | NFR-3 fails; use a lighter level or change the promise |

**Proposed rule:** choose the lightest level that finds at least 90% of the mistakes found by the deep check. The 90% is a proposal.

## What this test cannot tell

- **Speed on the Coolify server.** A rented server may be clearly slower than this Mac. AC-16 must be measured there later with the same games.
- **Whether categories are right** (AC-5). That needs the detectors and about 100 mistakes labelled by a person.
- **The full time.** The detectors do not exist yet, so the second pass uses a simple stand-in and may cover fewer positions than the real one.
- 20 games and 150 moves are a small sample, so the percentages will be rough.

## Approval

| Item | Status |
| --- | --- |
| Download Stockfish 19 (82.3 MB) and chess.js for this test | Approved 2026-12-29, once the username is given |
| Username or PGN files | Username given in chat 2026-12-29; not recorded here |
| The three levels and the 90% rule | Approved 2026-12-29 |
| Medium as the engine level | Accepted 2026-12-29 |

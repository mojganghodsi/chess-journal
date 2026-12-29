# Waiting line, fair turns and engine workers

Status: DRAFT, step 4 of 5 (Go into detail), part 3, 2026-12-29. Written by the main session. **Accepted by the owner on 2026-12-29**, including QU-1 to QU-5 and the smaller choices. Nothing has been built. Waiting times come from a simulation, not from a real server.

Covers FR-3, BR-16, NFR-2, NFR-3, AC-15, AC-16, AC-21, AC-30 and processes P3, P4, P9 to P11. Follows [ADR-11](adrs/011-journal-on-the-phone.md).

## The idea

Imported games wait in a line inside the central database. An **engine worker** is a separate program that runs Stockfish. When it is free, it asks the journal service for one game, analyses it, and sends back the whole result. It keeps nothing and never opens the database.

```mermaid
flowchart LR
  I[Import] --> N[1. New games]
  I --> F[2. First imports]
  O[Engine or rule change] --> S[3. Spare time]
  N --> C{Who is next?}
  F --> C
  S --> C
  C -->|one game| W[Engine worker]
  W -->|whole result| J[(Central database)]
  J -->|next sync| P[Phone]
```

## Who goes next

There are three lines:

| Line | What waits there | When it is served |
| --- | --- | --- |
| 1. New games | Newly played games, a new user's very first game, and games sent back with "Retry" | First |
| 2. First imports | The rest of a new user's games, up to 199 | When line 1 is empty; otherwise after every 3 new games |
| 3. Spare time | Old games redone after an engine or rule change | Only when lines 1 and 2 are empty |

Inside each line:

1. **Users take turns.** The next turn goes to the user who was served longest ago in that line.
2. **Newest game first** for that user.
3. If nobody else is waiting, one user can use every engine.

The count of 3 starts again whenever a first-import game is served. So if only an import is waiting and one new game arrives, that game is next (AC-30).

At most 10 of a user's games wait in line 1; more go to line 2. Otherwise someone returning after 100 fast games would be treated as if all were urgent.

A game being analysed is never interrupted for a more urgent one. That would waste work to save about a minute.

## Expected waiting times

**Simulated on 2026-12-29** (corrected the same day: the first version let idle engines start games slightly too early, so its waits were too short): 40 runs of 3 days for each case. It assumes 3 games per user per day, played 1 to 5 at a time, half of them between 19:00 and 23:00. Joining users all bring 200 games on the same evening. A game takes 60 s on average (this Mac, estimated) or 120 s (a server half as fast), and lengths vary. Time to notice a new game on Chess.com or Lichess is not included; that belongs to part 6.

**Importing is not analysing.** Importing 200 games takes seconds (8 s measured for Lichess). Analysis then runs in the background, newest game first, and each game can be reviewed as soon as it is ready. With two engines, 60 s a game and nobody else waiting, 100 games take about 50 minutes and 200 about 1 hour 40. The 9.5 hours below are for five new users at once, 1,000 games together.

### Which turn rule

100 users, 5 joining on one evening, 2 engines, 60 s a game:

| Rule | New games over 5 minutes | Slowest 5% of new games | All 200 games of a new user analysed, typical |
| --- | --- | --- | --- |
| First come, first served | 22% | over 7 hours | 4.8 hours |
| New games always first | 3.7% | over 4 minutes | 9.5 hours |
| **Every 4th turn to an import (chosen)** | 5.8% | over 5 minutes | 9.5 hours |
| Every 2nd turn to an import | 11.7% | over 10 minutes | 9.4 hours |

Fair turns matter a lot; the exact share matters little. "New games always first" is slightly faster for new games, but on a busy server an import could stand still for hours. Every 4th turn guarantees that it keeps moving.

### How many engines

With the chosen rule:

| Situation | Engines | New game ready, typical | New games over 5 minutes | All 200 games of a new user analysed, typical |
| --- | --- | --- | --- | --- |
| 10 users, 3 of them joining | 1 | 2 min | 9% | 9.9 hours |
| 10 users, 3 of them joining | 2 | 1.5 min | 0.3% | 4.7 hours |
| 100 users, 1 joining | 1 | 3 min | 35% | 6.2 hours |
| 100 users, 1 joining | 2 | 1.5 min | 4.5% | 2.7 hours |
| 100 users, 1 joining | 4 | 1 min | under 0.1% | 1.0 hour |
| 100 users, 5 joining | 2 | 1.5 min | 5.8% | 9.5 hours |
| 100 users, 5 joining | 4 | 1 min | 0.1% | 4.4 hours |
| 100 users, 1 joining, **slow server** | 2 | 4 min | 39% | 6.2 hours |
| 100 users, 1 joining, **slow server** | 4 | 2 min | 7% | 2.7 hours |

- A new user's **first game** was ready in 1 to 3 minutes in the typical case, and in under 8 in the worst case.
- **Two engines** suit the start. **Four** roughly halve the analysis time of an import and nearly remove long waits at 100 users. A slow server needs four, and even then about 7% of new games take over 5 minutes.
- Five games played in one sitting arrive together, so with one engine the last waits about 5 minutes even without other users.

## How a worker takes a game

```mermaid
sequenceDiagram
  participant W as Engine worker
  participant S as Journal service
  W->>S: Free. Stockfish 19, medium, rules 7
  S-->>W: Game moves, ticket, 3 minutes
  loop Every 30 seconds
    W->>S: Still working, 40 of 80 positions
    S-->>W: Continue (or stop: game removed)
  end
  W->>S: Whole result with ticket
  Note over S: Save result, close ticket,<br/>add change number, all at once
  S-->>W: Saved
```

- **Ticket:** a random code for this try. The game is held for 3 minutes, and every message extends that.
- **Whole results only.** If the worker stops halfway, nothing is saved and the game starts again (AC-15).
- **Versions must match.** The service gives a game only to a worker with the right engine, settings and rules.
- **No personal details.** The worker gets moves, clock times and result. It gets no names, notes, email address or link to the game.

### States of a waiting game

| From | What happens | To |
| --- | --- | --- |
| Waiting | A worker takes it | Being analysed |
| Being analysed | Result saved | Ready; leaves the line |
| Being analysed | No message for 3 minutes, or the worker reports an error | Waiting; counts as one try |
| Being analysed | Worker is shut down normally, for example during an update | Waiting; not counted |
| Waiting | 3 tries used | Failed, with a "Retry" button |
| Any | Game, username or account removed | Leaves the line; a late result is refused |

After a failed try the game waits 1 minute, then 10, so that it does not hold up others.

## What must always hold

| ID | Rule |
| --- | --- |
| QI-1 | A game is in the line at most once for each engine version |
| QI-2 | Importing a game and putting it in the line happen in one save |
| QI-3 | At most one ticket is valid for a game |
| QI-4 | The result, its labels, the closed ticket and the sync number are saved together or not at all |
| QI-5 | Sending the same result twice saves it once |
| QI-6 | A result is saved only if its ticket is valid and the game still exists, checked in the same save |
| QI-7 | A worker message can never change notes, puzzle results or settings |

## Edge cases

| Case | Result |
| --- | --- |
| Service restarts during an update | Workers keep analysing and resend the result until it is accepted. After starting, the service gives every open ticket 3 more minutes |
| Connection lost for more than 3 minutes | The ticket stays valid until the game is given to another worker. After that, the late result is refused |
| Result was saved, but the answer got lost | The worker sends it again; the service answers "already saved" |
| Stockfish hangs | If one position takes over 60 seconds, the worker stops Stockfish and reports an error |
| Every game fails, for example after a bad update | After 3 different games fail in a row, the worker stops taking games, the tries are not counted, and the operator is told. Otherwise the whole line would become "Failed" |
| Rules change while a game is analysed | The engine results are kept; only the labels are made again |
| Two users played each other | Analysed once for each. It costs a little extra but keeps the journals fully separate |
| Backup restored | All open tickets are cancelled and those games wait again |
| A game is missing from the line because of a bug | A daily check adds every game that has no result and is not failed or skipped |
| Very long game | It takes its full time and holds one engine. Others use the other engine |

## What the user sees

- **On Home during an import:** "34 of 200 games ready, about 3 hours left."
- **On a new game:** "Being analysed" or "Ready in about 4 minutes."
- **No worker for 5 minutes:** "Analysis is paused. Your games are safe."
- The estimate counts everyone's waiting games, but the app never shows how many others there are or what they do (AC-29).

## Running the workers

- **Start:** one worker program on the same server, running 2 games at a time. Each engine uses one processor core and up to about 370 MB of memory, as measured on this Mac.
- **The app stays quick:** the worker has lower priority and a processor limit, with at least one core left free. A slower engine gives the same result, because the amount of work is fixed, not the time.
- **More capacity:** raise the number, or start the same worker on another machine over a private network. The database does not move.
- **Four engines** need a server with at least 5 cores, better 6, because one or two must stay free for the app and Coolify. The engines need about 1.5 GB of memory. With four at once each game also ran 28% slower on this Mac, so expect a little less than double the speed of two.
- **When to add an engine:** when more than 5% of new games in a week take over 5 minutes.
- **Access:** each machine has its own key, stored as a Coolify secret and replaceable at any time. The worker address is not reachable from the internet.

## Choices (accepted by the owner, 2026-12-29)

| ID | Choice | Accepted | Alternative |
| --- | --- | --- | --- |
| QU-1 | How new games and first imports share the engines | New games first, but every 4th turn goes to an import | New games always first: slightly faster, but imports can stand still |
| QU-2 | How users share | One game each, in turn | Equal engine time: fairer to people with short games, but harder to build and explain |
| QU-3 | You unlink and **keep** the games while some still wait. AC-21 says that analysis stops | Finished games stay as they are. The others stay too, marked "Not analysed", and can be replayed | Finish analysing them anyway. This changes AC-21 |
| QU-4 | What the line is built with | A table in our own SQLite database: saved together with the games, nothing extra to run | A separate queue program such as BullMQ, which needs Redis: more features, but a second store that can disagree with the first |
| QU-5 | How many engines (raised by the owner) | A setting: start with 2, change to 4 when users grow or if the server has 6 cores or more | 4 from the first day: faster imports, but a bigger server |

### Smaller choices (accepted)

- 3 minutes per ticket, a message every 30 seconds, 3 tries.
- At most 10 of a user's games in line 1.
- A free worker asks again every 5 seconds.
- A new Stockfish process for each game, so that nothing carries over.
- Turn order is stored, so a restart does not change it.
- "Retry" puts the game in line 1 with 3 new tries.

## Open risks

- **The real server is unknown.** At half this Mac's speed, two engines are too few for 100 users in the evening, and four are just about enough. Measure there before inviting many people (AC-16).
- **The simulation rests on guesses,** mainly 3 games a day and the evening peak.
- **The 60 seconds is an estimate** from 77 s with four games at once.
- **Lost messages and restarts are only reasoned through.** They need a real test in step 5: stop the worker, the service and the connection at every point, and check QI-1 to QI-7.

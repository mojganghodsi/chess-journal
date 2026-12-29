# Architecture

Status: DRAFT, round 30, 2026-12-29. Step 1 (Understand, below) accepted by the owner on 2026-12-29. Step 2 accepted the same day. Step 3 ended with the owner choosing **proposal C** ([ADR-11](adrs/011-journal-on-the-phone.md)). **Now in step 4 of 5: Go into detail**, between parts 3 and 4. Part 1, [syncing](sync-design.md), part 2, analysis, and part 3, [queue and engine workers](queue-design.md), are accepted. See [architecture-proposals.md](architecture-proposals.md).

Inputs: [requirements.md](requirements.md), [design-decision.md](design-decision.md) (design A). The earlier one-player design is kept in [architecture-round-3.md](architecture-round-3.md) and was proposal A in step 2.

## Questions for the owner (answered 2026-12-29)

The owner accepted the suggestions: invitation only, growing to about 100 users; each proposal states the server it needs at the start and at 100 users; the suggested offline behaviour; requirement changes settled here. The actual server is still unknown.

| ID | Question | Why it changes the design | Suggestion |
| --- | --- | --- | --- |
| Q1 | Growing to about 100 users, not on the first day (owner, 2026-12-29). Still open: can anyone sign up, or only people you invite? | Decides engine capacity, sign-up, password recovery, abuse protection and how much terms and licence work is needed first | Invite-only |
| Q2 | Which server runs Coolify: processor, cores, memory, what else runs on it, and your monthly limit? | The engine needs steady processor time. Cores decide how long a new user waits | If not known yet, each proposal states the server it needs |
| Q3 | What should the installed app do without a connection? | Ranges from almost nothing to storing games and puzzles on the phone and syncing later | Open, show what was already loaded, and keep unsent notes and puzzle results until back online. No notifications |
| Q4 | Settle RI-12 to RI-17 here, or reopen refinement for a short round? | They change approved requirements | Settle them here. The owner has clarified that the product was always meant for several users, so this corrects the record rather than changing the target user |

## Decided by the owner (2026-12-29)

TypeScript, SQLite, Coolify, Node.js with Hono, and an installable web app. Earlier decisions also stand: self-hosted Stockfish 19, design A, phone first, original PGN kept, optional notes, unlimited puzzles, no coach in the first version.

These are constraints for every proposal. Also decided: one central database with a copy on the device ([ADR-10](adrs/010-central-database-device-copy.md)). Work is divided as in [ADR-11](adrs/011-journal-on-the-phone.md).

## Confirmed by the owner (2026-12-29)

- The server serves multiple users, growing to about 100; not on the first day. In each installed app, one user is signed in at a time.
- The prototype showed one user only to try out the one-user flow. Design A therefore still stands as the flow each user sees.

## Assumptions to correct

- One person can be signed in on at most two devices, such as the phone app and a browser (owner, 2026-12-29). Another person can use the same device after a sign-out.

- Each user has a private journal. Users cannot see each other's games, notes or progress.
- There is no sharing, coaching or comparison between users.
- You run the server. As its operator you could technically read stored data, including notes; the app would offer no screen for it.
- Judging rules are the same for everyone (BR-11).
- Each user can link one Chess.com and one Lichess username.

## Main processes

"New" marks what multiple users add.

| ID | Process | Steps, end to end | New |
| --- | --- | --- | --- |
| P1 | Join and sign in | Get access → create account → sign in → install the app → sign out, or recover access | Nearly all of it: joining, recovery, removing a user |
| P2 | Link a player | Enter username → look up → count games → confirm or cancel | Several people counting at once; two users may link the same player |
| P3 | First import | Confirm → save up to 200 games → queue them, newest first → first game ready to review | One person's 200 games must not block everyone else |
| P4 | Analyse a game | Take from queue → first pass → deeper pass → judge → categorise → save whole | Fair turns between users |
| P5 | Daily check | Every linked player at least once in 24 hours → fetch new games → queue | Many players through the same platform limits |
| P6 | Review a game | Home → game → step through mistakes → optional reason or note | Every read and write limited to its owner |
| P7 | Practise | Next puzzle → move → result saved → next review date | Same |
| P8 | See progress | Choose period and time control → trends, strengths, clock → games behind them | Same |
| P9 | Change rules or engine | New rule version → re-label every stored game → one version visible | Touches everyone's games at once |
| P10 | Leave | Unlink, export, or delete the journal, including while work is running | Must remove one person's data and leave all others intact, backups included |
| P11 | Run the service | Deploy, back up, restore, notice failures | An outage or bad restore now affects other people |

## Likely bottlenecks

### B1. Engine time (largest)

**Measured 2026-12-29 on a Mac, not on the server:** about 15 s (light), 48 s (medium) or 186 s (thorough) for a 40-move game; see [the test](analysis-speed-test.md). The owner chose **medium** the same day: 5.9 core-hours a day at 100 users, at this Mac's speed. The figures below were made before that and are arithmetic, not results: 200 games per new user (S3), and the engine running one game per core.

100 is the size the design must reach, not the number on the first day. The starting number is not known.

| Work, in core-hours | If a game takes 1 minute | If a game takes 5 minutes (the NFR-3 limit) |
| --- | --- | --- |
| One new user's first import, once | 3.3 | 16.7 |
| Everyday use, 10 users | 0.5 a day | 2.5 a day |
| Everyday use, 50 users | 2.5 a day | 12.5 a day |
| Everyday use, 100 users | 5 a day | 25 a day |
| Five new users joining each week, on top | 2.4 a day | 11.9 a day |

One core gives at most 24 core-hours a day. Everyday use assumes 3 games per user per day, and five joining a week is an example; both are guesses.

So a small server can be enough at the start, but at 5 minutes a game one core cannot carry 100 users. The design must let engine capacity grow without a rebuild, and the real time per game decides when.

NFR-3 promises 5 minutes only "when the queue is empty". With 100 users the queue will often not be empty, so the promise needs rewording (RI-15).

### Others

| ID | Bottleneck | What is known | Affects |
| --- | --- | --- | --- |
| B2 | Platform limits are shared by all users, because every request comes from one server | Chess.com: one request at a time is unlimited, parallel ones may be refused, and it may block an app entirely [1]. Lichess: one request at a time, up to 25 games a second without a login [2][3]. Measured 2026-12-22: 200 Lichess games in 8 s | P2, P3, P5. Done in turn, ten people counting Lichess games together would wait up to about 80 s for the last one, and 100 first imports would take about 13 minutes of downloading |
| B3 | SQLite allows one writer at a time | Reads continue during a write [4]. Normal writes here are small. Round 3 re-labels every game in **one transaction**, which would block all users' writes until it ends | P4, P6, P7, P9 |
| B4 | Engine and web app compete for the same processor | Not measured. The engine uses all the time it is given | P6, P7, P8 on a small server |
| B5 | Deploying | Coolify can briefly run the old and new containers together, but not for Docker Compose apps, which may have a short interruption [5]. Overlap could mean two workers at once | P3, P4, P11 |
| B6 | One server only | SQLite's shared-write mode needs every process on the same computer [4], and Coolify does not allow an app with stored files on several servers [6] | Growth: more users means a bigger server, or engine work moved elsewhere |
| B7 | Progress calculations | Resampling runs per user and category. Not measured; expected to be small | P8 |

## What breaks in the round 3 design

Found by reading it against the processes above. For step 2, not fixed here.

- Deleting a journal also deletes **the backups**. With several users, one person leaving would erase everyone's backups (P10).
- Restoring a backup would bring back a user who had deleted their data (P11).
- A game is stored once per platform ID. Two users who played each other both need it, each from their own side (P3).
- Settings are a single row, and accounts, attempts and review schedules have no owner (P6 to P8).
- "Newest game first" across everyone lets one active user delay others (P4).
- There is one account made by a setup command, with no way to join or recover access (P1).
- Unlinking and changing rules pause shared work (P9, P10).

## Requirement changes (applied 2026-12-29 as requirements revision 4)

RI-1 to RI-10 concern chess definitions and are unaffected by the number of users. The owner agreed them on 2026-12-28; see [architecture-round-3.md](architecture-round-3.md). RI-11 to RI-17 below are this document's own and differ from RI-11 to RI-13 there.

| ID | Now | Proposed |
| --- | --- | --- |
| RI-11 | S1: one player, the owner | **Confirmed and applied 2026-12-29:** multiple users on one server, one signed in per app. Growing to about 100 users; how they get access still depends on Q1 |
| RI-12 | FR-14, AC-20: one account, no public sign-up | One account per person, with a way to join, recover access and be removed |
| RI-13 | AC-14: data cannot be read without access to the journal | Also: a signed-in user can never read or change another user's data |
| RI-14 | BR-7: a game is stored once | A game appears once in each journal |
| RI-15 | NFR-3: 5 minutes when the queue is empty; newest first | Newest first within each user, with turns between users. New games from existing users should not wait for someone's whole first import. The waiting time is shown |
| RI-16 | FR-15, AC-21: delete the journal | Deletes only that person's account and data. It leaves the backups within 7 days (owner, 2026-12-29) |
| RI-17 | S2: opens in the browser | Can also be installed on the phone, with offline behaviour from Q3. Signing out clears data stored on that device |

If Q1 is "anyone who signs up", more is needed: proof that a player owns a linked username, abuse limits, and a review of platform terms, privacy duties and licences.

## Unknowns carried forward

- Analysis time on the real server. Time was measured only on a Mac.
- **Open risk, accepted by the owner 2026-12-29: category accuracy (AC-5).** Checked by two other LLMs, not by a person. Before the app is built on these categories, a person should label mistakes, and the gap found in the 3-move limit should be fixed and tested on new games.
- Size of the filtered puzzle data and of stored analysis.

## Sources (read 2026-12-29)

1. [Chess.com Published Data API](https://www.chess.com/news/view/published-data-api), "Rate Limiting"
2. [Lichess API specification](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/lichess-api.yaml), "Rate limiting"
3. [Lichess API, games by user](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/games/api-games-user-username.yaml)
4. [SQLite: Write-Ahead Logging](https://sqlite.org/wal.html)
5. [Coolify: Rolling updates](https://coolify.io/docs/knowledge-base/rolling-updates)
6. [Coolify: Persistent storage](https://coolify.io/docs/knowledge-base/persistent-storage)

## Step record

| Step | Status |
| --- | --- |
| 1. Understand | Accepted by the owner, 2026-12-29 |
| 2. Propose | Accepted by the owner, 2026-12-29. B and the first C by separate architect agents; A and the revised C by the main session |
| 3. Compare | Done by the main session; the owner chose C, 2026-12-29 |
| 4. Go into detail | In progress; parts below |
| 5. Prove it | Not started |

## Parts for step 4 (riskiest first)

| Part | Status |
| --- | --- |
| 1. [Syncing](sync-design.md) | Accepted by the owner, 2026-12-29 |
| 2. Analysis: speed test, two passes, categories, re-analysis after an engine change | [Speed test](analysis-speed-test.md) run and medium accepted 2026-12-29. [Categories](mistake-categories.md) accepted 2026-12-29. [Accuracy test](category-accuracy-test.md) on 50 mistakes: checked by two other LLMs on 2026-12-29 (38 and 31 of 50 the same as the app), not yet by a person (open risk). **Part finished:** [engine change](engine-change.md) accepted 2026-12-29 |
| 3. [Queue and engine workers](queue-design.md): fair turns, late results | Accepted by the owner, 2026-12-29 |
| 4. Data model and separation between users | Not started. Also the choices left from the tech stack round: React with Vite ([ADR-7](adrs/007-mobile-and-web-framework.md)), Drizzle ([ADR-8](adrs/008-data-access.md)), Vitest and Playwright, all proposed |
| 5. Accounts, invitations and recovery | Not started. Decided 2026-12-29: the owner has access first, and every user can invite others. People sign in by emailed link, without passwords, so an email-sending service is needed. Open: see "For part 5" below |
| 6. Imports and platform limits | Not started |
| 7. Progress and practice rules, with RI-1 to RI-10 (all agreed by the owner on 2026-12-28; to be checked against several users and the phone copy). Also the 40% limit for "Other" (AC-5): 42% in the 50-mistake sample | Not started |
| 8. Deploying, backups, restore and alerts | Not started |

## For part 5: signing in by emailed link

Decided by the owner on 2026-12-29. It replaces the earlier working assumption of no email service, with passwords and reset links sent by the owner. Not designed yet. To settle in part 5:

- **Which email service:** cost, where it stores data, and what it keeps. It will see each person's email address and sign-in link.
- **iPhone:** an emailed link opens in the browser, which may not share its sign-in with the app on the home screen. Not tested. The owner turned down a short code on 2026-12-29. The idea to test first: confirm in the browser, and the waiting app signs itself in (AC-28).
- **Link rules:** how long a link works, single use, and mail scanners that open links before the person does.
- **Limits:** how many sign-in emails and invitations one person can send, and how many accounts the server accepts. The design must reach about 100 (owner).
- **Removing a user (decided 2026-12-29):** no administrator screen; whoever runs the server uses a simple command there. To design: what it deletes, and what happens to the copy on that person's phone.
- **Two devices on an iPhone:** the browser and the installed app may count as two, so signing in by link could use both places (AC-32).
- **Recovery:** what happens when someone loses access to their email address.
- **If the email service is down:** nobody new can sign in; people already signed in are not affected.
- **Sign-in library:** Better Auth, proposed in [ADR-9](adrs/009-multi-user-sign-in.md), or our own code.

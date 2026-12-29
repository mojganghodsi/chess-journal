# Architecture proposals

Status: **Proposal C chosen by the owner on 2026-12-29** ([ADR-11](adrs/011-journal-on-the-phone.md)). The agent had recommended B. A and B are kept below as not chosen; the owner gave no reason. See also the [comparison](#comparison-step-3).

**Decided by the owner, 2026-12-29:** one central database with a copy on the device ([ADR-10](adrs/010-central-database-device-copy.md)). All three proposals follow it.

Main processes (P1 to P11) and bottlenecks (B1 to B7) are defined in [architecture.md](architecture.md).

| | A. One shared server | B. Separate engine workers | C. Whole journal on the phone |
| --- | --- | --- | --- |
| In one line | Web app and worker share one database | One service owns the database; workers ask it for games | B's server, and each phone keeps a synced copy of its user's journal |
| Users' data | One database, rows marked with their owner | One database, rows marked with their owner | One database, rows marked with their owner, plus a full copy on the user's phone |
| More engine capacity | A bigger server | More workers, also on other machines | More workers, also on other machines |
| Offline | As agreed | As agreed | More than agreed |

**Who wrote them.** A is the round 3 design, adapted by the main session. B and the first version of C were each written by a separate software-architect agent that was not shown the other drafts. The main session rewrote C on 2026-12-29 at the owner's request. The main session then checked all three and noted corrections. No independent review has taken place; that is step 5.

**True for all three**

- Time per game is not measured. All capacity figures are arithmetic.
- The databases stay on one server, so that server failing stops the app until it is restored.
- You send invitation and password-reset links yourself; there is no email service.
- **Backup clean-up (owner, 2026-12-29).** Data removed by deleting an account, or by unlinking with "remove games", is gone from all backups within 7 days.
  - Every night, after the new backup, all backups that are 7 days old are erased. A clean-up that ran only once a week could leave data for up to about 14 days.
  - A list of removed accounts and unlinked usernames (random IDs only) is kept apart from the backups and applied after any restore, before the app opens.
  - If the player unlinks but keeps the games, those games stay in the journal and in its backups.
  - If a backup or clean-up fails, you get an alert. What happens to the last good backup if failures continue for a week is for step 4.
- iPhones can erase stored data under low storage, and cannot send in the background. Unsent notes and results wait until the app is next open, and in rare cases could be lost.
- Coolify itself asks for [2 cores and 2 GB](https://coolify.io/docs/get-started/installation). Prices are unverified.

**The parts can be mixed.** The full phone copy can be added to A or B, at the start or later.

## Proposal A: one shared server (the current design, adapted)

### Idea in one paragraph

The [round 3 design](architecture-round-3.md), changed only where several users require it. One server holds everything: a web app and a background worker, both opening the same SQLite database. Every private record gets an owner. To add engine capacity, the server is made bigger and the worker runs more games at once.

### Diagram

```mermaid
flowchart LR
  P1[Installed app, user 1] -->|HTTPS| Web[Web app]
  P2[Installed app, user 2] -->|HTTPS| Web
  subgraph Server[One server, Docker Compose app in Coolify]
    Web --> DB[(Shared database: all users)]
    Web --> PZ[(Puzzles, read-only)]
    Worker[Worker] --> DB
    Worker --> SF[Stockfish, one process per game]
  end
  Worker --> CP[Chess.com and Lichess]
  DB -->|nightly, encrypted| BK[(Backup store)]
```

### Main parts and responsibilities

| Part | Does | Does not |
| --- | --- | --- |
| Installed app | Screens, moving pieces, keeping unsent notes and results | Decide labels, schedules or trends |
| Web app | Accounts, invitations, notes, attempts, all reads | Run the engine or download games |
| Worker | Downloads games one request at a time per platform; analyses, judges and categorises | Change notes or attempts |
| Chess core (shared code) | Rules, judging, practice order, trends | Read the database or network |

### Where data lives

Everything is in one database file on the server's disk, except puzzles, which have their own read-only file. Each game, analysis, note, attempt and setting carries its owner's ID. The job queue is a table in the same database, so saving a result and closing its job happen together or not at all. The phone holds recently loaded screens and unsent changes only.

If two users played each other, each journal has its own copy of the game, and it is analysed twice. This keeps deletion simple.

### Tech stack

Versions and licences read from the npm registry, Node.js and GitHub on 2026-12-29.

| Choice | Why | Status |
| --- | --- | --- |
| TypeScript, Node.js 26 LTS, Hono 5 (MIT) | One language everywhere | Decided; versions proposed |
| SQLite through better-sqlite3 13 (MIT) | Established. Node's built-in SQLite is still marked "release candidate" | SQLite decided; library proposed |
| Coolify 4, as one Docker Compose app | Both processes share one disk | Coolify decided; Compose proposed |
| Stockfish 19 | Already chosen | Decided |
| chess.js 1.4 (BSD-2-Clause) | Chess rules | Proposed |
| Vite 8 and Workbox 7 (MIT) | Build the app and its offline start | Proposed |
| Argon2id passwords, server sessions | As in round 3; [built into Node.js](https://nodejs.org/docs/latest-v26.x/api/crypto.html), so no extra package | Proposed |

### How it handles each bottleneck

| ID | Answer |
| --- | --- |
| B1 Engine time | Several games at once, one per core. New games come before first imports, but every fourth turn goes to a first import, so new users are not stuck. Within each group, users take turns, newest game first. The expected wait is shown |
| B2 Platform limits | One worker makes all game downloads, one request at a time per platform. The web app's username lookup must go through it too |
| B3 One writer | Engine work happens outside the database; only the finished result is written. Re-labelling must run **one user at a time**, not everyone in one transaction as in round 3 |
| B4 Shared processor | The worker gets a processor limit, leaving room for the web app |
| B5 Deploying | Compose replaces containers with a short interruption. The app retries unsent changes. An interrupted game goes back in the queue |
| B6 One server | **Not solved, only postponed.** Growth ends at the largest server you are willing to rent |
| B7 Progress | Calculated in the web app, for one user at a time |

### Multiple users

- **Joining:** you create a one-time invitation link; the person sets a username and password. Recovery is also a one-time link from you, so no email service is needed.
- **Isolation:** by code. Every query must filter by owner, and one forgotten filter could show a user someone else's data. All private reads go through one shared layer, and every route is tested with a second user.
- **Leaving:** the person's rows are deleted at once and running work for them is discarded. Backups are cleaned up as described at the top.

### Offline

Meets S2: the app opens, shows what was already loaded, and sends unsent notes and results later. Each result has its own ID, so sending twice counts once. Signing out clears the phone; if something is unsent, the app warns first.

### Server needed at the start and at 100 users

Estimates, not measurements. They use 3 games per user per day and five new users a week.

| Users | If a game takes 1 minute | If a game takes 5 minutes |
| --- | --- | --- |
| 10 | 0.5 + 2.4 = 2.9 core-hours a day (0.1 core) | 2.5 + 11.9 = 14.4 (0.6 core) |
| 100 | 5 + 2.4 = 7.4 (0.3 core) | 25 + 11.9 = 36.9 (1.5 cores) |

These are averages, so queues form in busy hours. Coolify itself asks for [2 cores and 2 GB](https://coolify.io/docs/get-started/installation). Proposed size if it runs on the same server: 4 cores at the start, two of them for the engine. The same server fits 100 users on average in both cases, but the slow case leaves little room for busy evenings, so expect to need 6 to 8 cores. Memory and price are not checked.

### What is hard or risky

- Privacy depends on every query being right.
- The engine, web app and all data share one machine: if it fails, everyone is offline until a restore.
- Two processes write to the same database, so the rules for claiming jobs must be exact.
- Moving engine work to another machine later means changing how the worker gets its jobs.

## Proposal B: separate engine workers

### Idea in one paragraph

One program, the **journal service**, does everything except chess analysis, and only it opens the database. Separate **engine workers** keep no data: each asks the service for a game, analyses it, and sends back the whole result. Workers start on the same server. Later, more can run on other machines without moving the database.

### Diagram

```mermaid
flowchart LR
  Phone["Installed app<br/>one signed-in user"] -->|HTTPS| Web["Journal service<br/>app, imports, queue, backups"]
  Web --> DB[("Journal database<br/>all users")]
  Web --> PZ[("Puzzle database<br/>read-only")]
  Web -->|one request at a time each| P["Chess.com and Lichess"]
  W1["Engine worker<br/>same server"] -->|"take game, send result (worker key)"| Web
  W2["Engine worker<br/>other machine, later"] -.->|private network| Web
  Web -->|encrypted, nightly| B[("Backup store")]
```

### Main parts and responsibilities

| Part | Does | Never does |
| --- | --- | --- |
| Installed app | Shows design A; keeps unsent notes and results | Decides labels or schedules |
| Journal service | Sign-in, imports, notes, practice, progress, queue, backups | Runs the engine |
| Engine worker | Analyses, judges and categorises one game at a time | Opens the database; receives notes or user names |
| Chess core (shared code) | Round 3 chess rules | Reads database or network |

How a worker takes a game:

- **Lease:** it holds the game for 3 minutes and renews every 30 seconds. If it stops, the game returns to the queue. Three failed tries mark the game failed.
- **Late result:** saved only if that lease is still current and the game still exists. Sending it twice saves it once.
- **Fair turns:** users take turns, newest game first within each user. New games go before first imports, but every fourth turn goes to a first import. A new user's first game counts as a new game.

### Where data lives

- **One shared database** for all users. It suits this shape: one program does all the writing, and fair turns need everyone's queue. Its weak points are under "Multiple users".
- **Puzzles:** a separate read-only file.
- **Phones:** a temporary copy for offline use.

### Tech stack

Versions and licences checked 2026-12-29.

| Choice | Why | Status |
| --- | --- | --- |
| TypeScript [7.1.2](https://registry.npmjs.org/typescript/latest), Apache-2.0 | Same chess code everywhere | Decided |
| Node.js [26.15.1](https://nodejs.org/dist/index.json) | Newest long-term version; [password hashing](https://nodejs.org/docs/latest-v26.x/api/crypto.html) included | Node decided, version proposed |
| Hono [5.0.6](https://registry.npmjs.org/hono/latest), MIT | Serves app and workers | Decided |
| SQLite, [public domain](https://sqlite.org/copyright.html) | No database server | Decided |
| better-sqlite3 [13.2.0](https://registry.npmjs.org/better-sqlite3/latest), MIT | Connects Node to SQLite; Node's own module is still a [release candidate](https://nodejs.org/docs/latest-v26.x/api/sqlite.html) | Proposed |
| Stockfish [19](https://github.com/official-stockfish/Stockfish/releases/latest), [GPL-3.0](https://github.com/official-stockfish/Stockfish/blob/master/Copying.txt) | Runs as a separate program | Decided |
| React [19.3.1](https://registry.npmjs.org/react/latest), Vite [8.4.6](https://registry.npmjs.org/vite/latest), vite-plugin-pwa [2.0.0](https://registry.npmjs.org/vite-plugin-pwa/latest), all MIT | Screens and installation | PWA decided, tools proposed |
| chess.js [1.4.0](https://registry.npmjs.org/chess.js/latest), BSD-2-Clause | Chess rules | Proposed |
| restic [0.20.0](https://github.com/restic/restic/releases/latest), [BSD-2-Clause](https://github.com/restic/restic/blob/master/LICENSE) | Encrypted backups | Proposed |
| Coolify [4.7.13](https://github.com/coollabsio/coolify/releases/latest), [Apache-2.0](https://github.com/coollabsio/coolify/blob/main/LICENSE) | Runs the service and workers | Decided |

Self-hosting this software needs no paid licence. Server and backup storage prices are **unverified**.

### How it handles each bottleneck

| ID | Answer |
| --- | --- |
| B1 Engine time | Add workers, here or elsewhere. The app shows the expected wait |
| B2 Platform limits | Imports run in the service, with one line per platform: people waiting for a count first, then daily checks. The tenth person could still wait about 80 s |
| B3 One writer | Writes are short. For new rules, workers prepare new labels beside the old ones; one small write then switches everyone |
| B4 Shared processor | Limit the workers and keep one core free, or move them away |
| B5 Deploying | Workers may overlap: each game has one lease. The service must not, so [rolling updates are off](https://coolify.io/docs/knowledge-base/rolling-updates) and each deploy causes a short interruption. Workers resend finished results |
| B6 One server | The database stays on one server. Workers store no files, so Coolify's [one-server limit](https://coolify.io/docs/knowledge-base/persistent-storage) does not apply to them |
| B7 Progress | Calculated in a separate thread and kept until new games arrive |

### Multiple users

**Joining.** You send a single-use invitation link; the person chooses a name and password. A single-use reset link recovers access and signs out all their devices. No email service is needed.

**Isolation.** Every row has an owner, taken from the session. The risk: one query without the owner check could show another person's data. Automatic tests must try every route as a second user. If two users played each other, the game is stored and analysed twice, which keeps deletion simple.

**Leaving.** Only that person's rows are deleted, and results still being calculated are discarded. Other people's data and backups stay.

**Backups.** One encrypted copy each night, cleaned up as described at the top. A restore can lose up to a day of notes. Restoring only one user needs manual work.

### Offline

The app opens, shows what was already loaded, and keeps unsent notes and puzzle results until it is next open online. Repeated results count once. If a note changed on two devices, the app shows both versions. Signing out warns about unsent items, then clears the device. If that happens offline, the server session ends at the next connection.

### Server needed at the start and at 100 users

**Estimates; time per game is not measured.** One worker uses one core. Assumes 3 games per user per day and 200 per first import.

| Case | 1 minute per game | 5 minutes per game |
| --- | --- | --- |
| 10 users, everyday | 10 × 3 × 1 min = 0.5 core-hours a day | 2.5 core-hours a day |
| All 10 first imports, 2 workers | 33 core-hours, about 17 hours | 167 core-hours, about 3.5 days |
| 100 users, plus 5 joining a week | 5 + 2.4 = 7.4 core-hours a day | 25 + 11.9 = 36.9 core-hours a day |
| Workers at 100 users | 1 (31% busy) | 2 (77% busy), or 3 for busy evenings (51%) |

- **Start:** 4 cores, 8 GB memory, 80 GB disk, with two workers. Coolify itself asks for [2 cores and 2 GB](https://coolify.io/docs/get-started/installation).
- **100 users:** the same server at 1 minute. At 5 minutes, add a second machine with 2 to 4 cores.
- **Disk:** if an analysed game takes 50 KB (a guess), 129,500 games after a year need about 6.5 GB.

Server sizes are judgement, not test results. Cheap shared cores may be slower.

### What is hard or risky

- **The service is a single point of failure.** If it stops, the app, imports and queue all stop. More workers do not help.
- **A bad deploy hurts more.** The old version stops before the new one is proven, so we need a tested way back.
- **One busy program.** Database calls block the service while they run. Large imports and exports must be cut into small pieces.
- **More to build at the start.** Leases, keys and resending are needed even on one server, but pay off only if a second machine is needed.
- **Version mismatch.** A worker with old rules may send old labels. The service must check, keep the engine facts and redo the labels.
- **Remote workers need a private network and a key.** A stolen key could expose waiting games and allow false results, but not reveal notes or accounts.
- **Wrong choice if** analysis takes about 1 minute per game and use stays small. The extra parts would then bring little.

## Proposal C: central database, with the whole journal on the phone

### Idea in one paragraph

All journals live in one central database on the Coolify server, which has the final word. Each phone also keeps a full copy of its signed-in user's journal, so reviewing, practising and progress work from the phone, with or without a connection. The server side works as in B: one service owns the database, and engine workers ask it for games.

### Diagram

```mermaid
flowchart LR
  subgraph Phone["Phone: one signed-in user"]
    App["App and chess rules"] <--> Copy[("Full copy of own journal")]
  end
  Copy <-->|sync| S["Journal service: sign-in, sync, imports, queue"]
  S --> DB[("Central database: all users")]
  S --> PZ[("Puzzles, read-only")]
  W["Engine workers"] -->|"take game, send result"| S
  S --> P["Chess.com and Lichess"]
  S -->|nightly, encrypted| B[("Backup store")]
```

### Main parts and responsibilities

| Part | Does | Never does |
| --- | --- | --- |
| Phone app | Shows games, puzzles and progress from its own copy; keeps notes and results until sent | Import, run the engine or change labels |
| Journal service | Sign-in, sync, imports, queue, backups | Run the engine |
| Engine worker | Analyses, judges and categorises one game at a time, as in B | Open the database |
| Chess core | Same code on phone, service and worker | Read a database or network |

### Where data lives

| Place | Holds |
| --- | --- |
| Central database | Everything for all users, each row marked with its owner, plus the queue |
| Phone | The signed-in user's whole journal, a small pack of theme puzzles, and unsent items |

**How syncing works.** Every change in a journal gets the next number in that user's own sequence. The phone sends its unsent items, then asks for everything after the last number it has. Removals are sent as changes too, so unlinked games also leave the phone. A result, its queue entry and its change number are saved together or not at all.

**Conflicts.** Puzzle results are only added; the server recalculates review dates. If a note changed on two devices, both texts are kept and the user chooses. For difficulty, the last change received wins.

### Tech stack

As in B, with one addition. Versions and licences checked 2026-12-29.

| Choice | Why | Status |
| --- | --- | --- |
| TypeScript, Node.js, Hono, SQLite, Coolify, Stockfish 19, installable web app | As in B | Decided |
| better-sqlite3, React, Vite, vite-plugin-pwa, chess.js, restic, built-in password hashing | As in B | Proposed |
| [Dexie 4.4.7](https://www.npmjs.com/package/dexie), Apache-2.0 | Stores the copy on the phone. The syncing is our own code | Proposed |

### How it handles each bottleneck

| ID | Answer |
| --- | --- |
| B1 Engine time | As in B: fair turns, and more workers when needed |
| B2 Platform limits | As in B. The phone copy does not help |
| B3 One writer | As in B: short writes, and new labels prepared beside the old ones |
| B4 Shared processor | As in B. Most screens read from the phone, so the server does less |
| B5 Deploying | As in B: a short interruption, which users notice less because the phone keeps working |
| B6 One server | As in B: the database stays on one server, workers can move |
| B7 Progress | Calculated on the phone. Speed on old phones is not measured |

### Multiple users

**Joining and recovery.** As in B: single-use links that you send.

**Isolation.** As in B: every row has an owner, taken from the session. Sync sends a whole journal at once, so a mistake there would expose more than a mistake on one screen. It needs the strictest tests with a second user.

**Rule changes.** The server switches everyone at once. A phone shows the old labels until the full new set has arrived, never a mix.

**Leaving and backups.** Only that person's rows are deleted, and backups are cleaned up as described at the top. A removed user's phone keeps its copy until it next connects.

### Offline

| Agreed (S2) | Extra here |
| --- | --- |
| App opens, loaded items visible, unsent notes and results sent later | Games never opened, all own-mistake puzzles, a small theme-puzzle pack, progress for any period |

- **iPhone:** no [background sending](https://github.com/mdn/browser-compat-data/blob/main/api/SyncManager.json); items go out while the app is open.
- **Erased storage:** low storage can [erase the copy](https://webkit.org/blog/14403/updates-to-storage-policy/). The journal downloads again, but **unsent items are lost**. The app shows how many are waiting.
- **Sign-out:** warns about unsent items, then clears the copy.

### Server needed at the start and at 100 users

Same estimates as B, because engine work decides the size: 4 cores and 8 GB at the start; at 100 users the same server at 1 minute per game, or a second machine at 5 minutes.

**Phone storage:** if an analysed game takes 40 KB (a guess), the first 200 games need about 8 MB, and 1,300 games after a year about 52 MB.

### What is hard or risky

- **Sync is the largest risk.** Mistakes can lose notes or show old data.
- **More than was agreed offline.** The extra costs a sync system, a second data format to maintain, a conflict screen and more testing.
- **Old apps.** A phone may return after months. The server must accept its unsent items, then require an update.
- **Restoring.** Phones may be newer than the restored server and must download again. Notes since the nightly backup may be lost.
- **Private notes on phones** can be read by anyone using the unlocked phone before sign-out.
- **B's risks also apply:** one service that everything depends on, and more to build at the start.
- **Wrong choice if** the agreed offline use is enough.

## Comparison (step 3)

Done on paper by the main session, 2026-12-29. **Nothing here was measured**, except the download times from the earlier prototype. "Same" means that the proposals do not differ. T is the time to analyse one game.

### Every process, step by step

| Process | A. One shared server | B. Separate engine workers | C. Whole journal on the phone |
| --- | --- | --- | --- |
| **P1 Join and sign in:** open link → create account → sign in → install | Same. A lost or expired link needs a new one from you | Same | Same, then the first full download (empty for a new user) |
| **P2 Link a player:** username → count → confirm | The web app must ask the worker to look up and count. If the worker is down, linking stops | The service does it alone. Fewer steps | As B |
| | All: Lichess took 8 s for 200 games, so the tenth person in line waits about 80 s | | |
| **P3 First import:** save → queue → first game ready | All: the first game is ready after at most the current game plus its own, about 2 × T, if no other new games are ahead of it | Same | Same, then it must sync to the phone |
| **P4 Analyse:** take → two passes → label → save | Worker saves directly. If it stops, the claim expires and the game runs again | Result travels to the service. Extra cases: lost connection, late result, old worker version. Each has a rule | As B |
| **P5 Daily check** | All: 100 users × 2 platforms × 4 checks = 800 requests a day, one every 108 s. No problem in a single line | Same | Same |
| **P6 Review a game** | Each unopened game needs a connection | As A | Opens from the phone. A game analysed since the last sync appears only after syncing |
| **P7 Practise** | Next puzzle needs a connection unless already loaded | As A | Works offline. Two devices can offer the same puzzle; both results count |
| **P8 See progress** | Calculated on the server, one user at a time | As A, in a separate thread | Calculated on the phone; slow phones are a risk |
| **P9 Change rules** | One user at a time. For a while, users have different versions | Prepared beside the old labels, then switched at once | As B, then every phone downloads all its labels again |
| **P9 Change engine** | All games must be analysed again (see below). Only a bigger server helps | Extra workers can be rented for a short time | As B, plus a full download on every phone |
| **P10 Leave** | Delete rows; the worker's unfinished result is refused | Same, checked when the result arrives | Same, but the phone keeps its copy until it next connects |
| **P11 Deploy** | Web app and worker restart together; unfinished games start again | Service has a short interruption; workers continue and resend. Two things to deploy, with matching versions | As B, and old phone apps must still be understood |
| **P11 Restore** | Up to a day of notes lost; removals applied again | Same | Same, and phones that are newer than the server must download again |

### Capacity, looked at again

| At 100 users, with 5 joining a week | T = 1 minute | T = 5 minutes |
| --- | --- | --- |
| Average engine work | 7.4 core-hours a day | 36.9 core-hours a day |
| How busy two engine cores are | 15% | 77% |
| Analyse everything again after a year (129,500 games), two cores | 45 days | 225 days |
| The same with 16 cores | 5.6 days | 28 days |

**Finding 1.** Everyday use alone does not rule out A. Two engine cores cover the average even at 5 minutes, with little room for busy evenings. Earlier summaries made this difference sound larger than it is.

**Finding 2.** Changing the engine or its settings is the heavy case, in every proposal. The old results must stay visible until the new ones are complete. Step 4 must decide whether to analyse again everything, only recent games, or nothing.

### Side by side

| | A | B | C |
| --- | --- | --- | --- |
| Effort to build | Lowest | A little more: job requests, worker key, version check | Clearly the most: B plus syncing, conflicts and old apps |
| Effort to run | One thing to deploy | Two things to deploy | Two, plus supporting old phone copies |
| What can lose data | Restore from backup | Restore from backup | Also sync mistakes |
| Who can read private notes | Web app and worker | Service only; workers never see notes | Service, and anyone with the unlocked phone, for the whole journal |
| Growth | One bigger machine | More machines | More machines |
| Software fees | None | None | None |
| Server (estimate, price unverified) | 4 cores, then 6 to 8 in the slow case | 4 cores, then a second machine in the slow case | As B |
| Offline | As agreed | As agreed | More than agreed |

### Recommendation: B, starting on one server

- **Why not C:** it costs the most and carries the largest risk, for offline use beyond what was agreed. It can be added to B later.
- **Why B over A:** this is close. B keeps private notes away from the engine, keeps analysis running while the app is updated, has only one program writing to the database, and can borrow machines for a large re-analysis. A is simpler and would also work for 100 users.
- **How to keep B small:** run the service and workers on one server first. Add a second machine only when waiting times show the need.
- **What would change this:** if the least code matters most to you, or you never expect to analyse old games again, choose A.

The choice does not depend on the speed test, but the server size and the NFR-3 promise do. The test should therefore be the first item in step 4.

## Set aside: C, first version (a journal file per user)

Replaced on 2026-12-29 at the owner's request. The owner asked why the journal data could not live in the central database on Coolify, with a copy on the phone. Separate files are not needed for speed at 100 users. Kept here unchanged for reference; its gains were stronger separation, immediate deletion of one user's backups, and restoring one user alone.

### Idea in one paragraph

Each user has their own SQLite journal file on the server. A small control database knows the users and the waiting work. The phone keeps a copy of its user's journal, so reviewing, practising and progress work from the phone. The server imports games, runs the engine and has the final word. Chess rules, import steps and analysis stay as in round 3.

### Diagram

```mermaid
flowchart LR
  subgraph Phone[Phone: one signed-in user]
    App[App and chess rules] <--> Copy[(Copy of own journal)]
  end
  Copy <-->|sync| S[Server: sign-in, sync, import, queue]
  S <--> C[(Control database)]
  S <--> J[(One journal file per user)]
  S --> Z[(Shared puzzles)]
  E[Engine worker: Stockfish 19] <-->|job, result| S
  S --> P[Chess.com and Lichess]
  S --> B[Encrypted backups, one per user]
```

### Main parts and responsibilities

| Part | Does | Never does |
| --- | --- | --- |
| Phone app | Shows games, puzzles, progress; queues notes and results | Import, engine work, changing labels |
| Server | Sign-in, sync, import, fair queue, backups | Engine work |
| Engine worker | Analyses and labels one game at a time | Open a database |
| Chess rules | Same code on phone, server and worker | Read a network or database |

### Where data lives

| Place | Holds |
| --- | --- |
| Control database | Accounts, invitations, sessions, job queue, copy of linked usernames |
| Journal file | Linked usernames (true record), games, analysis, notes, attempts, settings |
| Phone | All labels, full recent games, unsent items |

**Keeping databases in step.** SQLite cannot guarantee one save across two files in its shared-write mode [1]. So the journal is written first and is the truth. A regular check repairs the queue, and every job can safely run twice. For deletion, the account is blocked first, then the file is removed.

**Sync conflicts.** Puzzle results are only added, so they cannot conflict; review dates are recalculated. If a note changed on two devices, both texts are kept and the user chooses. For difficulty, the last change received wins.

### Tech stack

Versions and licences checked 2026-12-29.

| Choice | Why | Status |
| --- | --- | --- |
| [TypeScript 7.1.2](https://www.npmjs.com/package/typescript), Apache-2.0 | One language everywhere | Owner |
| [Node.js 26](https://github.com/nodejs/Release) | Supported until April 2029 | Owner; version proposed |
| [Hono 5.0.6](https://www.npmjs.com/package/hono), MIT | Server framework | Owner |
| SQLite, [better-sqlite3 13.2.0](https://www.npmjs.com/package/better-sqlite3), MIT | Handles many files simply | Owner; library proposed |
| [Coolify 4.7.13](https://github.com/coollabsio/coolify/releases), Apache-2.0 | Deployment | Owner |
| [Stockfish 19](https://github.com/official-stockfish/Stockfish/releases/tag/sf_19), GPL-3.0 | Analysis | Owner |
| [React 19.3.1](https://www.npmjs.com/package/react), MIT | Screens | Proposed |
| [Dexie 4.4.7](https://www.npmjs.com/package/dexie), Apache-2.0 | Phone storage; sync is our own code | Proposed |
| [vite-plugin-pwa 2.0.0](https://www.npmjs.com/package/vite-plugin-pwa), MIT | Install, offline opening | Proposed |
| [Better Auth 1.7.32](https://www.npmjs.com/package/better-auth), MIT | Avoids own password code; invite-only setup unverified | Proposed |
| [restic 0.20.0](https://github.com/restic/restic/releases), BSD-2-Clause | Encrypted backups; storage price unverified | Proposed |

### How it handles each bottleneck

| ID | Answer |
| --- | --- |
| B1 Engine time | Users take turns; new games go before first imports, which keep a reserved share. Add workers to grow |
| B2 Platform limits | One request line per platform, shared by all. The phone copy does not help |
| B3 One writer | Users write to different files. Shared control writes are tiny |
| B4 Shared processor | Engine gets its own cores; most screens read from the phone |
| B5 Deploying | Time-limited job claims prevent double results. File changes must also work with the previous version |
| B6 One server | Databases stay on one server; engine workers can move to others |
| B7 Progress | Calculated on the phone; speed on old phones not measured |

### Multiple users

**Joining.** You send a single-use invitation link, which creates the account and an empty journal. You also send reset links for lost passwords, so no email service is needed.

**Isolation.** The server picks the file from the session, never from the request, and checks the owner stored inside. A forgotten filter cannot expose another user; opening the wrong file still could.

**Rule changes.** Journals are re-labelled one by one. For a while users may have different rule versions, but nobody sees a mix. Phones switch only when the full new set has arrived.

**Leaving and backups.** Deleting removes that user's file and their backups only. Their backups can be erased at once; only their account name stays in control database backups, for up to 7 days. After unlinking with "remove games", the user's older backups are cleaned up as described at the top. One user can be restored alone.

### Offline

| Agreed (S2) | Extra here |
| --- | --- |
| App opens, loaded items visible, unsent notes and results sent later | Games never opened, own-mistake puzzles, a small theme-puzzle pack, progress for any period |

**S2 does not need the extra.** It costs a sync system, a second data format to maintain, a conflict screen and more testing. Separate journal files also work without it.

- **iPhone:** no background sending [2]; items go out while the app is open.
- **Erased storage:** Safari may delete data after 7 days of use without a visit to the site [3]. Installed apps are safer, but low storage can still erase data [4]. The journal downloads again; **unsent items are lost**. The app shows how many are waiting.
- **Sign-out:** warns about unsent items, then clears the copy. If offline, the server session ends only on reconnecting.
- **Removed users** keep their copy until the phone reconnects.

### Server needed at the start and at 100 users

**All estimates; time per game is not measured.** Assumes 3 games per user per day, 200 per first import, one game per core, and 10 users at the start.

| Engine core-hours | 1 minute per game | 5 minutes per game |
| --- | --- | --- |
| 10 users, daily (30 games) | 0.5 | 2.5 |
| All 10 joining at once (2,000 games) | 33 | 167, or 7 days on one core |
| 100 users, daily (300 games) | 5 | 25 |
| 5 joining weekly (1,000 games ÷ 7) | 2.4 | 11.9 |
| Daily total at 100 | 7.4 | 36.9 |
| Engine cores needed (÷ 24) | 0.3, so 1 | 1.5, so 2; 3 with room for busy days |

- **Start:** 2 cores, 4 GB memory; one core for the engine.
- **100 users:** 2 cores at 1 minute; 4 cores, 8 GB at 5 minutes.
- **Disk:** guessing 40 KB per game and 1,300 games each after a year: about 5 GB, before backups.

Example: Hetzner dedicated servers start at €36.99 a month for 2 cores and €73.49 for 4, before VAT [5].

### What is hard or risky

- **Sync is the largest risk.** Mistakes can lose notes or show old data.
- **More than 100 users need.** Their writes are small, so separate files are not needed for speed. The gain is isolation, clean deletion and single-user restore.
- **Many files to upgrade,** each backed up first. One failure locks out one user, but must be noticed.
- **Old apps.** A phone may return after months. The server must accept its unsent items, then require an update.
- **Restoring.** Phones may be newer than the restored server and must download again. Notes since the nightly backup may be lost.
- **Private notes on phones** are readable by anyone using the unlocked phone before sign-out.
- **No overview.** Questions across all users need every file or extra counters.
- **Wrong choice if** S2 is all you want offline, or the least code matters most.

Sources: 1. [SQLite](https://www.sqlite.org/lang_attach.html) · 2. [MDN data](https://github.com/mdn/browser-compat-data/blob/main/api/SyncManager.json) · 3. [WebKit, 7-day limit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) · 4. [WebKit, storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/) · 5. [Hetzner](https://www.hetzner.com/cloud/general-purpose/)

### Notes from the main session on this first version

- The starting size of 2 cores leaves no room for Coolify on the same server. If it runs there, start with 4 cores, as in A and B.
- The Hetzner prices are treated as unverified, because the architect of B found conflicting prices on the same provider's pages.
- Its engine workers follow the same idea as B. What is new here is the file per user and the phone copy.
- The numbers in brackets refer to the sources above.

# Data and separation between users

Status: DRAFT, step 4 of 5 (Go into detail), part 4, 2026-12-29. Written by the main session. **Accepted by the owner on 2026-12-29**, including DA-1 to DA-5 and the smaller choices. The app is not built. A small throwaway database was used to check some points; see "What was checked".

Covers BR-2, BR-5, BR-7, BR-11, BR-15, FR-13, FR-15, NFR-1, NFR-2, AC-13, AC-14, AC-21, AC-23, AC-29 and AC-31. Follows [ADR-2](adrs/002-facts-and-labels.md), [ADR-10](adrs/010-central-database-device-copy.md) and [ADR-11](adrs/011-journal-on-the-phone.md).

## The idea

Everyone's data is in one central database. **Every private record carries the ID of the user it belongs to,** and the app can only reach records through a door that is already locked to the signed-in user.

## What is stored

```mermaid
erDiagram
  USER ||--|| JOURNAL : has
  JOURNAL ||--o{ LINKED_USERNAME : has
  JOURNAL ||--o{ GAME : has
  LINKED_USERNAME ||--o{ GAME : brought
  GAME ||--o{ ENGINE_RESULT : "one per engine version"
  ENGINE_RESULT ||--o{ LABELS : "one per rule version"
  GAME ||--o{ NOTE : "one per move"
  JOURNAL ||--o{ PUZZLE_RESULT : has
  JOURNAL ||--o{ REVIEW_DATE : "one per puzzle"
  GAME ||--o{ WAITING_GAME : "in the line"
```

| Record | Holds | Unique within one journal by |
| --- | --- | --- |
| User | Email address, sign-in data (part 5) | - |
| Journal | Change counter, journal ID, difficulty, time zone, engine version in use | User |
| Linked username | Platform, username, last check, active or ended | One active username per platform |
| Game | Original PGN, never changed; date, colour, ratings, time control, state | Platform and its game number |
| Engine result | Everything Stockfish found for that game, never edited | Game and engine version |
| Labels | Mistakes, categories, stage, clock labels, chances; can be rebuilt | Game, engine version and rule version |
| Note | Reason and text for one move, and when it was written | Game and move |
| Puzzle result | First move, solved or not, when; never edited | An ID made on the phone |
| Review date | Next date and streak; can be rebuilt from the results | Puzzle |
| Removal marker | A random ID and the change number, nothing else; kept 90 days | ID |
| Waiting game | Line, ticket, tries ([part 3](queue-design.md)) | Game and engine version |

**Shared by everyone, with nothing private in it:** rule versions, engine versions, and the Lichess puzzles in their own read-only file.

Notes and puzzle results point to the game and move, never to a label. So new rules or a new engine cannot lose them.

If two users played each other, each journal has its own copy of the game and its analysis.

## How users stay separate

SQLite has no built-in user separation, so four safeguards work together. A mistake in one should be caught by another.

| Safeguard | What it does |
| --- | --- |
| 1. **Owner in every key** | A record is found by user *and* ID together. The database itself refuses a note that belongs to one user and points to another user's game |
| 2. **One door** | Code asks for "the journal of this signed-in user" and gets only functions for that journal. No screen or route may use the database directly; an automatic check stops the build if one does |
| 3. **ID and pass must match** (owner, 2026-12-29) | Signing in gives the app a secret pass, the session. Every request carries the pass and the user's ID. The server finds the user from the pass and refuses if the ID differs. The ID alone never opens anything. Another user's record gets "not found", which does not reveal that it exists |
| 4. **Two-user test** | Before each new version goes live, a program creates two made-up users, signs in as one, and tries to open, change and delete the other's data on every route. If anything works, the version is blocked. A new route without this test is blocked too |

A few jobs work across users: the waiting line, daily checks, backups and removing a user. They have their own small door, which never returns notes or puzzle results.

You run the server, so you could technically read the database. The app has no screen for it, and invited people should be told.

## Saving and syncing

- **One change, one number.** Each save raises that journal's counter and stamps the changed records together ([part 1](sync-design.md)).
- **A repeated message counts once,** because each note action and puzzle result has its own ID.
- **The phone keeps the same records** for its one user, in a separate store per user.
- **Progress, weaknesses and practice order are not stored.** They are calculated from labels and results by the same code on phone and server, so they cannot become outdated.

## Changing the rules

The earlier design changed every game's labels in one large save, which would block everyone. Now:

1. New labels are prepared beside the old ones, in small steps.
2. New games get both sets meanwhile.
3. When every game is done, one small save switches everyone to the new rules.
4. The old labels are removed later, after phones have had 90 days to update.

This changes one detail of ADR-2. The rest stays.

## Removing data

- **Removing games or a user** happens in small steps of 50 games, so others are not held up. The first step already hides everything, so nothing half-removed is visible.
- **Deleted means gone.** Normally SQLite only marks deleted text as free space, and it can stay readable inside the file and in backups. The setting `secure_delete` overwrites it, and backups are made with `VACUUM INTO`, which copies only live data.
- **After a restore,** removed data must not return (AC-21). A list of removed random IDs is kept outside the database for 8 days and applied before the app opens. Details in part 8.

## Edge cases

| Case | Result |
| --- | --- |
| You unlink, keep the games, then link the same username again | Games already there are recognised and not doubled |
| You link a second username that played against your first one | The game appears once and stays on the side it was first saved from |
| A note is sent for a move that does not exist | Refused |
| An update to the database structure fails | The app does not start with a half-changed database; the backup made just before is used |
| Someone else signs in on the same phone | They get their own store; the first was cleared at sign-out |
| The user ID and the pass do not match, for example because the phone still holds another person's copy | Nothing is read or saved. The app locks that copy, keeps its unsent items for their owner, and asks the person to sign in again |
| The app has a bug and asks for another user's game | "Not found" |

## Size

Measured on 40 test games: one analysis takes about 14 KB, or 4.5 KB compressed, for a 40-move game. For the PGN and the labels, 2.5 KB each is assumed.

| | Games | About |
| --- | --- | --- |
| One user after a year, on the phone | 1,300 | 25 MB |
| 100 users after a year, on the server | 129,500 | 1.5 GB |

An engine change temporarily adds about 0.6 GB. 7 daily backups must fit too, but how far they compress is not measured.

## What was checked

On 2026-12-29, in a throwaway database on this Mac (SQLite 3.53.0), deleted afterwards:

| Question | Result |
| --- | --- |
| Can one user's note be attached to another's game? | Refused by the database |
| Can the same game be saved twice in one journal? | Refused; allowed once in each of two journals |
| Is deleted text still in a backup? | With normal settings, **yes**. With `secure_delete`, or with `VACUUM INTO`, no |
| How long is everyone held up when one user of 100 is deleted? | 156 ms in one go; at most 47 ms in steps of 50 games |
| How long does it take to read one user's labels for a year? | 17 ms |

The database held 129,500 made-up games. A server may be slower.

## Choices (accepted by the owner, 2026-12-29)

| ID | Choice | Accepted | Alternatives |
| --- | --- | --- | --- |
| DA-1 | How to keep users apart in the one database | All four safeguards above | Only checking the owner in each query: less work, but one forgotten check exposes someone's notes |
| DA-2 | How to store an analysis | One compressed package per game. The app always needs the whole game anyway | One record per position: searchable, but over 10 million records after a year |
| DA-3 | Tool for talking to the database | Drizzle with better-sqlite3: tables described once in TypeScript, close to normal SQL ([ADR-8](adrs/008-data-access.md)) | Kysely: precise, but tables are described twice. Prisma: further from SQL |
| DA-4 | Tool for building the screens | React with Vite: the most help and examples available ([ADR-7](adrs/007-mobile-and-web-framework.md)) | Svelte: less code, but fewer ready parts |
| DA-5 | Test tools | Vitest for the rules, Playwright for the real app in Chrome's and Safari's engines | Jest with Cypress: works, but needs more setup beside Vite |

### Smaller choices (accepted)

| Topic | Accepted |
| --- | --- |
| Versions (checked 2026-12-29) | React 19.3, Vite 8.4, better-sqlite3 13.2, Vitest 5.1, Playwright 1.66. All MIT or Apache-2.0 |
| Drizzle version | 0.45.4 today. Version 1.0 is close (release candidate 6); use it if it is final when building starts. Fix the exact version |
| Checking input | Zod 4 |
| Moving between screens | React Router 8 |
| Loading data on screen | Dexie's own live queries. TanStack Query from the earlier list is no longer needed, because screens read from the phone |
| Installing and opening offline | vite-plugin-pwa 2.0 |
| Look and charts | Plain CSS and our own SVG charts |
| Code layout | One repository with `core`, `db`, `api`, `worker` and `app`, using pnpm |
| Code checks and logs | Biome; pino, never logging notes or email addresses |
| Password library | Dropped, because there are no passwords |

## What this means for the routes

Because the phone holds the journal, screens no longer ask the server for games, practice or progress. The server keeps routes for syncing, linking and importing, unlinking, retry, export, deleting, and accounts. [api-contracts.md](api-contracts.md) still describes the older routes; it will be rewritten after parts 5 and 6, which add the last ones.

## Open risks

- **Safeguards 2 and 4 are only as good as the checks that enforce them.** Step 5 must include trying to break in as a second user.
- **Speed on older phones** is not measured. Calculating progress over 1,300 games happens there.
- **PGN and label sizes are assumed.**
- better-sqlite3 is not yet tested with Node.js 26 on the real server.

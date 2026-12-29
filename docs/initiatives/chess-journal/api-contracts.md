# API/interface contracts

Status: approved by the owner on 2026-12-28 for the [round 3 design](architecture-round-3.md), which assumes one player. Additions made during specification (`outcome`, `clock`, `window`, `result`, `timeZone`, `not_enough_chances`) are drafts. It will be revised for [proposal C](architecture.md) in step 4.

## Consumers and general rules

The only consumer is our own phone app. JSON over HTTPS. Every route needs a session except sign-in. Times are UTC. Lists use `cursor` and `limit`.

## Routes

| Route | Purpose | Requirements |
| --- | --- | --- |
| `POST /api/session`, `DELETE /api/session` | Sign in, sign out | FR-14 |
| `GET /api/accounts` | Linked usernames, last check and number of games | FR-1 |
| `POST /api/import-previews` | Look up a username and start counting its games. Saves nothing to the journal | FR-18 |
| `GET /api/import-previews/{id}` | Player found, count so far, whether counting is finished | FR-18 |
| `POST /api/import-previews/{id}/confirm` | Link the user and import the counted games. Refused if another username is linked on that platform | FR-1, FR-2, FR-18 |
| `DELETE /api/import-previews/{id}` | "No, change username" | FR-18 |
| `DELETE /api/accounts/{platform}` | Unlink and remove everything from that user; needs `{"confirm":"UNLINK"}`. `GET /api/accounts` gives the game count for the warning | FR-15 |
| `POST /api/imports` | Check for new games now | FR-2 |
| `GET /api/status` | Import count, analysis progress, last check | FR-2, NFR-3 |
| `GET /api/home` | Mistakes left to retry, newest games | FR-4, BR-9 |
| `GET /api/games` | Game list, with filters, including `category`, `theme`, `phase`, `period`, `window` (`now` or `before`), `timeClass`, `outcome` (`found`, `missed` or `mistake`) and `clock` (`time_trouble` or `too_fast`) | FR-4, AC-6 |
| `GET /api/games/{id}` | Moves, judgements for both sides (own mistakes with `category`, `theme`, `phase` and clock labels), notes, chances found and missed with their move numbers, difficult good moves | FR-4, FR-5 |
| `POST /api/games/{id}/retry` | Retry a failed analysis | NFR-2 |
| `PUT`, `DELETE /api/games/{id}/moves/{n}/reflection` | Save or remove a reason or note | FR-9 |
| `GET /api/practice/next?category=&phase=&exclude=` | Next puzzle. With `category` or `phase`, own mistakes in it come first, then its theme | FR-10, FR-11, BR-9 |
| `GET /api/puzzles/{id}` | One chosen puzzle, such as "Practise this position" | FR-10 |
| `POST /api/attempts` | Record a result | FR-12 |
| `GET /api/progress?period=&timeClass=` | Trends, weaknesses, strengths, mistake counts per category, theme and phase | FR-6, FR-7 |
| `GET /api/clock-insights?period=` | Clock counts and exclusions | FR-8 |
| `GET /api/rules` | Current definitions | BR-11 |
| `GET`, `PUT /api/settings` | `difficulty`: `default`, `easier` or `harder`. The server fixes the puzzle rating when it is set. `timeZone`: taken from the phone (ER-9) | FR-16 |
| `GET /api/export` | ZIP with `games.pgn` and `journal.json` | FR-15 |
| `DELETE /api/journal` | Delete all data; needs `{"confirm":"DELETE"}` | FR-15 |

The app checks status every few seconds while work is running. Live connections are not needed.

## Examples

Import preview, once counting is finished:

```json
{ "id": "pv_7k2", "platform": "lichess", "username": "german11",
  "rating": { "timeClass": "blitz", "value": 1051 }, "lastSeen": "2026-12-28",
  "state": "ready", "gamesFound": 200, "moreThanLimit": true }
```

The app shows: "german11 on Lichess. 200 games to import (only the newest 200). Import games from this user?"

Next puzzle:

```json
{
  "id": "own:lichess:abc123:31",
  "source": "own_mistake",
  "fen": "…",
  "sideToMove": "black",
  "solutions": [["d5b4"], ["d5c3"]],
  "gameId": "lichess:abc123",
  "explanation": { "played": "Kf7", "lostPoints": 17, "bestLine": ["…"],
    "category": "missed_tactic", "text": "Nb4 forks the queen and the rook." },
  "notice": null
}
```

`solutions` lists every accepted line. The app hides it and `explanation` until the attempt ends. `notice` carries messages such as "No new puzzles at your level; this one is slightly harder."

Attempt (`id` is made on the phone, so a resend is safe):

```json
{ "id": "0192…", "puzzleId": "own:lichess:abc123:31", "firstMove": "d5b4", "result": "solved", "at": "2026-12-28T09:00:00Z" }
```

`result` is `solved`, `failed` or `gave_up` (ER-8). Moves include a promotion piece, such as `e7e8q`.

Returns `{ "streak": 1, "nextReview": "2026-12-31", "countedForSchedule": true }`.

Progress item:

```json
{ "category": "missed_tactic", "label": "no_clear_change", "measure": "chances_found",
  "now": { "games": 34, "found": 21, "chances": 40 },
  "before": { "games": 31, "found": 17, "chances": 38 } }
```

`category` is one of `missed_mate`, `hanging_piece`, `missed_tactic`, `allowed_tactic`, `lost_pawn`, `uncategorised`. All except `missed_mate` and `missed_tactic` use mistakes instead of chances:

```json
{ "category": "hanging_piece", "label": "not_enough_games", "measure": "mistakes_per_100_moves",
  "now": { "games": 12, "mistakes": 5, "moves": 410 },
  "before": { "games": 9, "mistakes": 4, "moves": 305 } }
```

`label` is one of `improving`, `worsening`, `no_clear_change`, `not_enough_games`, `not_enough_chances`. Each item also carries `checkedAt`, the end time of the last game in the check (ER-5).

Phase item. It has no trend label, and `moves` counts only moves in that phase:

```json
{ "phase": "endgame", "now": { "games": 12, "mistakes": 5, "moves": 160 },
  "before": { "games": 9, "mistakes": 4, "moves": 118 } }
```

Weakness item. `phases` holds counts only, never a trend label; `theme` may be null:

```json
{ "category": "missed_tactic", "theme": "fork", "mistakes": 9, "lostPointsPerGame": 4.1,
  "phases": { "opening": 1, "middlegame": 7, "endgame": 1 } }
```

## Error semantics

`{ "error": { "code": "…", "message": "…" } }`, with a message the player can act on.

| Status | Codes |
| --- | --- |
| 401 | `not_signed_in` |
| 404 | `not_found`, `player_not_found` |
| 409 | `import_running`, `not_analysed`, `other_username_linked`, `preview_not_ready` |
| 410 | `preview_expired` |
| 422 | `invalid_input` |
| 429 | `too_many_sign_ins` |
| 503 | `platform_unavailable` |

## Validation and idempotency

- Usernames, notes (500 characters), move numbers and puzzle IDs are checked on the server.
- All `PUT` and `DELETE` routes can be repeated safely.
- A repeated attempt ID returns the first result.

## Export format

`journal.json` carries `schemaVersion`, accounts, game metadata, labels with their rule version, reflections, attempts and settings. Game IDs link it to `games.pgn`.

## Contract tests

- Every route except sign-in returns 401 without a session.
- The same attempt sent twice changes the schedule once.
- Progress is identical before and after adding attempts.
- After deletion, every read is empty, including when analysis or a backup was running.
- After choosing `harder`, a new player rating leaves the puzzle rating unchanged; choosing `default` follows it again.
- `opening`, `middlegame` and `endgame` are refused as a `category`.
- Every category and phase in progress returns the games behind its numbers, for both periods. Strengths use `outcome=found`.
- Phase counts of a weakness add up to its number of mistakes.
- "Another puzzle" never returns an excluded ID.
- A cancelled or expired preview leaves the journal unchanged; confirming twice imports once.
- Switching from username A to B never saves A's late results under B.

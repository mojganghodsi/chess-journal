# Syncing in detail

Status: DRAFT, step 4 of 5 (Go into detail), part 1, 2026-12-29. Written by the main session. Nothing here has been built or tested. **Accepted by the owner on 2026-12-29**, including SY-1 to SY-5, the third-device rule and the smaller choices.

Covers S2, FR-9, FR-10 to FR-12, FR-15, AC-14, AC-20, AC-21, NFR-2, and processes P6 to P11. Follows [ADR-10](adrs/010-central-database-device-copy.md) and [ADR-11](adrs/011-journal-on-the-phone.md).

## The idea

The server's journal is the official one. The phone holds a copy, plus a **waiting list** of the user's own actions that the server has not confirmed. The screen shows the copy with the waiting list applied on top, so a note appears at once, online or not.

```mermaid
sequenceDiagram
  participant P as Phone
  participant S as Journal service
  P->>S: 1. Send waiting notes and results
  S-->>P: Accepted, or refused with a reason
  P->>S: 2. Anything after change 412?
  S-->>P: Changes 413 to 430
  Note over P: 3. Save changes and the number 430 together
```

Sending always comes before fetching.

## What moves

| Direction | What | Notes |
| --- | --- | --- |
| Server to phone | Games with moves and analysis, labels, notes, puzzle results, review dates, settings, linked usernames | The whole journal of that user |
| Server to phone | A pack of theme puzzles | Refreshed when online |
| Phone to server | Notes and reasons, puzzle results, difficulty | The only things that can be changed offline |
| Online only | Import, unlink, export, delete, sign-in, retry a failed analysis | They need the server or cannot be undone |

## How the phone knows what is new

- Each journal has its own counter. Every change adds one and stamps the changed record, in the same save as the change itself.
- The phone remembers the last number it saved and asks for everything after it, in pages.
- Removing something leaves a small marker with a random ID and no content, so the phone removes it too.
- Markers are kept for 90 days. A phone that has been away longer downloads the journal again.
- SQLite makes one change at a time, so numbers always become visible in order and none can be skipped.

**First download.** The service notes the current number, sends the journal newest games first, then the phone asks for changes after that number. The app is usable from the first games. A repeated full download is prepared beside the old copy, which stays in use until the new one is complete.

## Contract

| Route | Purpose |
| --- | --- |
| `POST /api/sync/push` | A list of actions, each with its own ID. Each gets its own answer |
| `GET /api/sync/changes?after=412` | Changes and removal markers, the last number, and whether more follow |
| `GET /api/sync/full?cursor=` | First or repeated full download |
| `GET /api/sync/labels?rules=7` | A complete label set for one rule version |
| `GET /api/sync/puzzle-pack` | Theme puzzles for offline use |

Each answer also carries the sync format version, the active rule version and the **journal ID** (see "After a restore"). The owner comes from the session. Each request also carries the user's ID, and is refused if the two do not match (owner, 2026-12-29). An action on a game that is not the user's is refused.

## Conflicts and repeats

| Case | What happens |
| --- | --- |
| Connection drops after the server saved | The phone sends again. The action ID is known, so the first answer is returned and nothing is saved twice |
| Same note changed on two devices | The version **written** last wins and replaces the other, even if the older one arrives later. The replaced text is gone. The same rule applies when both devices are online |
| Note deleted on one device, edited on another | Whichever was done last wins |
| Same puzzle solved on two devices | Both results are kept. The server replays them in time order and sets the review date |
| Phone's own review date differs from the server's | The phone calculates a provisional date offline; the server's replaces it |
| Phone clock is wrong | When sending, the phone also gives its current time. The server compares it with its own and corrects the times. A clock changed while offline can still give a wrong order |
| Difficulty changed on two devices | The last change made wins |
| Note on a game that was removed meanwhile | Refused. The app shows the text so that the user can copy it |
| Game newly analysed or re-labelled | Arrives as a normal change. Notes and results point to the move, not the label, so they stay |

## New rules or a new engine

Sending every label as a change would create a very large sync for everyone. Instead, the service announces the active rule version. If it differs, the phone downloads that label set beside the old one and switches when it is complete. The user never sees a mix, and offline phones keep the old labels until they connect. A new engine analysis works the same way.

The phone calculates progress with the same shared code as the server. If a rule version needs newer code than the phone has, the app asks to update first.

## Failures

| Failure | What the user sees | What happens |
| --- | --- | --- |
| No connection | "2 items waiting to send" | Tries again when opened, when back online, and with growing gaps |
| Phone storage full | A clear message | Keeps newest games, drops older details; they need a connection |
| Phone storage erased by the system | Journal loads again | Full download. **Items not yet sent are lost** |
| App closed during syncing | Nothing | Changes and their number are saved together, so it continues where it stopped |
| App open in two tabs | Nothing | Only one tab syncs at a time |
| Very old app | "Update to continue" | Waiting items are still accepted; the copy is then rebuilt |

The app asks the system for protected storage. On iPhone this is [decided by the system](https://webkit.org/blog/14403/updates-to-storage-policy/), and being installed on the Home Screen helps. iPhones cannot send in the background, so items leave only while the app is open.

### After a restore

A restored server is older than the phones. Each restore gives every journal a new journal ID. A phone that sees a new ID:

1. sends its waiting items, and also everything it sent in the last 8 days, which it keeps for this purpose;
2. downloads the journal again.

Actions the server already has are recognised by their ID. This can recover notes and results written after the last nightly backup, if the phone still has them.

## Privacy and sign-out

- The phone's copy is stored per user. If the signed-in user differs from the copy's owner, the copy is not opened.
- **Sign-out** first tries to send waiting items and warns if some remain. Then it clears the copy, the waiting list and the puzzle pack.
- **Sign-out while offline** clears the phone at once. The browser cannot remove the protected session cookie itself, so the app remembers to end the session and does that before anything else at the next connection.
- **Session ended:** the copy is locked, not shown, and waiting items are kept until the same user signs in.
- **Account deleted:** the copy is cleared at the next contact. Until then it stays on the phone.
- **Unlink with "remove games":** removed from the user's other devices at their next sync.
- Sync answers are never stored in the browser's general cache.
- The copy is not separately encrypted. Anyone using the unlocked phone can read it before sign-out.

## Main choices

| ID | Choice | Alternatives | Why this one |
| --- | --- | --- | --- |
| SY-1 | Our own sync over normal requests, with [Dexie](https://www.npmjs.com/package/dexie) 4.4.7 (Apache-2.0) storing data on the phone | [RxDB](https://rxdb.info/replication-http.html) 17.8.0 (Apache-2.0): works with our own routes, but brings its own database layer. [PowerSync](https://docs.powersync.com/intro/powersync-overview) and [Electric](https://electric.ax/docs/intro): the listed source databases do not include SQLite. SQLite in the browser: same queries as the server, but a larger download and more storage limits to test | Only three kinds of action go up, so the rules stay small. The cost: we must test it thoroughly ourselves |
| SY-2 | The note written last wins (owner) | Keep both and ask: loses nothing, but needs an extra screen. Make the second device wait: impossible offline, because it cannot know about the other edit | Simple, and a clash is rare with two devices per person |
| SY-3 | The copy can be read for 30 days without contact with the server | No limit: a removed user could read it forever. Shorter: annoying on long trips | Balances use and privacy. AC-20 needs a limit to mean something offline |
| SY-4 | Offline theme pack of 200 puzzles, spread over the player's categories at their difficulty | Larger: more storage. None: offline practice ends after own mistakes | Practice has no limit online; offline it ends when the pack does, and the app says so. Results are sent when back online (owner) |
| SY-5 | Phones keep sent items for 8 days, to repair a restored server | Not keeping them: simpler, but up to a day of notes is lost | Backups are kept 7 days, so 8 covers every restore |

## Two devices per user (owner, 2026-12-29)

A user can be signed in on at most two devices, such as the phone app and a browser. Signing in on a third shows the two devices and asks which one to sign out. That device locks its copy at its next contact and keeps unsent items until the same user signs in there again. An installed app and a browser on the same phone may count as two devices, because they can have separate storage.

## After practising offline

When the phone is online again, puzzle results are sent, and review dates and "learned" puzzles are updated on both devices. Improving or worsening labels do not change, because they come only from games (BR-8).

## Smaller choices (accepted)

- When the user opens a note while online, the app first gets its newest version.
- Closing a note without changing it sends nothing, so an old tab cannot overwrite a newer note.
- Sync when the app opens, returns to the front, comes back online, and a few seconds after a note or result.
- While games are being analysed and the app is open, check once a minute.
- 500 changes per page.
- Removal markers kept 90 days.
- The server supports the current and previous sync format.
- When the phone's storage format changes, the copy is downloaded again rather than converted; only the waiting list is converted.
- "Next day" for reviews uses the phone's local date, sent with each result.

## Effect on the requirements

The owner confirmed on 2026-12-29 that the full copy belongs in the first version. S2 and AC-31 were therefore applied as requirements revision 5:

- **S2:** Offline, the player can use their whole journal: review, practise, see progress and write notes. Importing and account actions need a connection.
- **AC-31:** After a completed sync, with the connection off, every analysed game opens, own-mistake puzzles and the puzzle pack work, and progress shows for any period. Notes and results made offline appear on the server once each after reconnecting. Unsent items are counted on screen.

## Not known yet

- Size of a journal on the phone. The earlier 40 KB per game is a guess.
- Speed of progress calculations on an old phone.
- How often iPhones erase the storage of an installed app in practice.

**Test proposed for step 5:** a small, disposable program with one server and two pretend phones. It drops connections, repeats and reorders messages and restores an old backup, then checks that nothing is lost, doubled or shown to the wrong user.

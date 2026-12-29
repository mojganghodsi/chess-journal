# Architecture: so far and what remains

As of 2026-12-29, round 34. **Paused by the owner after step 4, part 4.** Nothing is built. This page is a summary; the linked documents decide.

## So far

| Step | Status |
| --- | --- |
| 1. Understand | Accepted |
| 2. Propose | Accepted: three proposals |
| 3. Compare | Proposal C chosen: one central database, separate engine workers, and the whole journal on the phone |
| 4. Go into detail | 4 of 8 parts accepted |
| 5. Prove it | Not started |

| Part of step 4 | Main decisions |
| --- | --- |
| 1. [Syncing](sync-design.md) | Works offline and sends changes later. The note written last wins. At most two devices per user |
| 2. Analysis | [Medium](analysis-speed-test.md) engine level. Six [categories](mistake-categories.md), with "Lost a pawn" on its own; if two fit, the bigger loss decides. After an [engine change](engine-change.md), the last 6 months are redone first |
| 3. [Waiting line and engine workers](queue-design.md) | Users take turns, newest game first. New games first, but every 4th turn goes to a first import. Start with 2 engines, 4 later |
| 4. [Data and separation](data-design.md) | [Four safeguards](adrs/012-user-separation.md) keep users apart; the app sends both the user's ID and the session. React with Vite, Drizzle, Vitest and Playwright |

**Decided earlier:** TypeScript, SQLite, Coolify, Node.js with Hono, Stockfish 19, an installable web app, design A.

**Decided for part 5 already:** the owner has access first; every user can invite others; sign-in by emailed link, without passwords or codes; no administrator screen; whoever runs the server removes a user with a command.

## What remains

### In step 4

| Part | To settle |
| --- | --- |
| 5. Accounts, invitations and recovery | Email service; signing in on an iPhone; how long links, invitations and sign-ins last; limits; lost access to email; what removing a user deletes; sign-in tool |
| 6. Importing games | How often to check for new games; sharing the Chess.com and Lichess limits between users |
| 7. Progress and practice rules | Most rules are agreed. Check them against several users and the phone copy, and the 40% limit for "Other" (42% in the sample) |
| 8. Running the app | Updates, backups, restoring, alerts |

After parts 5 and 6, [api-contracts.md](api-contracts.md) is rewritten.

### In step 5

- Measure analysis time on the real server.
- Test restarts, lost connections and syncing.
- Try to break in as a second user.
- Measure speed on an older phone.
- Ask an independent reviewer to look for mistakes, then get the owner's final approval.

### Needed from the owner

- Where Coolify runs, and the server's cores and memory.
- Feedback on the working prototype.
- **Open risk:** a person's labels for the category test. So far only two other LLMs checked it.

### After the architecture

The [specification](specification.md) is an older, paused draft. It must be updated, then approved, before anything is built.

# ADR-9: Better Auth for several users

- Status: proposed. Would replace ADR-6 if accepted
- Date: 2026-12-29
- Related requirements: FR-14, FR-15, AC-14, AC-20, AC-21, S1, RI-13

## Context

The owner said there will be multiple users and suggested Better Auth. The approved scope is one player. Users are invited; there is no public sign-up (owner, 2026-12-29).

## Decision

Use Better Auth inside our own Hono server, storing users and sessions in our SQLite database through Drizzle. Sessions stay in a secure cookie. **Under review 2026-12-29:** the owner prefers magic links over passwords and no administrator (requirements revision 9), which Better Auth would cover with its magic link and email code parts. To be worked out when architecture resumes.

## Alternatives and evidence

| Option | For | Against |
| --- | --- | --- |
| **Better Auth 1.7 (proposed)** | MIT; documented support for Hono, Drizzle and SQLite; accepts Drizzle 0.45; sign-up, password reset, admin and more; data stays with us | Security fixes must be installed quickly: its GitHub page lists many published advisories, several from November 2026 |
| Own code (ADR-6) | Smallest for one account | Sign-up, email checks and password reset are easy to get wrong |
| Hosted service | Least work | Outside company holds user data; possible cost |

Checked 2026-12-29 in the npm registry, its documentation and its GitHub advisories. Not installed or tried.

## Consequences

Sign-in is the small part. Several users also change:

- **Data:** every game, note, attempt, setting and schedule belongs to a user, and every read and write must check that user. I-1 becomes one game per user, platform and game ID, because two users may have played each other.
- **Analysis queue:** users take turns, so one large import cannot block the others. At 12.5 s per game, ten first imports of 200 games take about 7 hours with one engine.
- **Password reset:** needs either an email service or a reset link made by the owner (proposed, FR-20).
- **Delete and backup:** "Delete journal" becomes "delete my account", for one user inside a shared backup.
- **Username ownership:** anyone could link another person's public username.
- **Later, for public sign-up only:** abuse limits, a privacy policy and more administration.

SQLite still fits a small group. Many active users would reopen that choice.

## Verification and follow-ups

Test with two users that neither can read, change, export or delete the other's data through any route. Subscribe to the library's security advisories.

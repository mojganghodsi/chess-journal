# ADR-6: One account with a password and server sessions

- Status: password part replaced on 2026-12-29: the owner chose sign-in by emailed link, for several users. A new ADR follows in architecture step 4, part 5. The session cookie part is still proposed
- Date: 2026-12-28
- Related requirements: FR-14, AC-14, AC-20

## Context

One owner, private notes, no public sign-up.

## Decision

Create the account with a setup command. Store only a slow password hash (Argon2id). Use a random session in a secure, HTTP-only cookie, removed on sign-out.

## Alternatives and evidence

- Passkey: stronger and quicker on a phone, but needs a recovery path.
- Email link: needs an email service.
- Sign in with Lichess: ties private notes to an outside account.

## Consequences

Simple and self-contained. The password can be reset only on the server.

## Verification and follow-ups

Test every route without a session. Passkeys can be added later.

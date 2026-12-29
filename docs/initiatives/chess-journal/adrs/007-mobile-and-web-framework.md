# ADR-7: One React app, wrapped for phones with Capacitor

- Status: partly accepted 2026-12-29: installable web app first, Node.js with Hono. React with Vite is proposed; the Capacitor shell is deferred
- Date: 2026-12-29
- Related requirements: S2, NFR-4, NFR-5, FR-14, FR-17, RI-11, RI-12

## Context

The owner needs a mobile app. The approved scope was a phone-first web app. Screens, board and rules should not be built twice.

## Decision

Build the screens once with React and Vite, talking to a separate Hono API. Make it installable from the browser. If a store release is wanted later, wrap the same files with Capacitor for iPhone and Android.

## Alternatives and evidence

| Option | For | Against |
| --- | --- | --- |
| **Installable web app (accepted)** | Free, no store, updates at once | Installed from the browser, not from a store |
| Capacitor shell (deferred) | Real app icon and store release, same code | Build tools for each phone; a different sign-in path (RI-12); Apple asks for more than a "repackaged website" ([rule 4.2](https://developer.apple.com/app-store/review/guidelines/)), so App Store approval is not certain |
| Expo and React Native | Most native feel | Separate board and screens; browser version needs extra work; replaces the tested HTML board |

| Framework | For | Against |
| --- | --- | --- |
| **React with Vite (proposed)** | Plain files for Capacitor; largest choice of help; closest to Expo if ever needed | More code than Svelte |
| SvelteKit | Less code, small downloads | Fewer ready parts; no path to React Native |
| Next.js | Popular, complete | Built around server-made pages, which a phone shell cannot use |

Fastify is a sound alternative to Hono; it is larger, and nothing here needs its extras.

Elysia (raised by the owner, 2026-12-29) is the closest alternative: MIT, TypeScript, with checks, types and a typed client built in. It is made for Bun first and runs on Node.js through a separate adapter, last released in February 2026 (checked in the npm registry). Choosing it makes most sense together with Bun, which would also change the runtime, the SQLite driver (Bun's own instead of better-sqlite3, which still has open Bun issues) and need its own check with Playwright. Its speed advantage does not matter for one player; Stockfish takes the time. Hono runs on both Node.js and Bun.

Store costs: Apple 99 USD a year ([Apple](https://developer.apple.com/support/enrollment/)); Google 25 USD once (secondary sources). Confirm before paying.

## Consequences

The web app stays usable without any store. If the shell is added, the API must accept a session token as well as a cookie, and allow requests from the app's own address only. A phone app in a store updates more slowly than the server, so the API must keep working with the previous app version.

## Verification and follow-ups

Early test: add the app to the owner's home screen, then sign in, drag a piece and sign out. Repeat in a Capacitor test build before adding the shell. If the App Store is wanted, plan what the app does beyond the website before paying for an account.

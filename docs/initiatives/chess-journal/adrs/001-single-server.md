# ADR-1: One server with SQLite

- Status: accepted 2026-12-28; SQLite on one server confirmed by the owner 2026-12-29. The process split is superseded by [ADR-11](011-journal-on-the-phone.md)
- Date: 2026-12-28
- Related requirements: S1, FR-2, FR-3, NFR-2, FR-15

## Context

One player, but long engine jobs that must run without the phone being open.

## Decision

Run the web app and the worker as two processes on one Linux server, sharing a SQLite database. The job queue is a database table.

**Hosting (owner, 2026-12-29): Coolify.** Deploy as one Docker Compose application with two services, `web` and `worker`, on the same server, sharing one named volume for the databases. Only `web` is reachable, through Coolify's HTTPS proxy. Passwords and keys are set as Coolify secrets, never in the repository.

## Alternatives and evidence

- Managed hosting plus a managed database: more parts, and the engine still needs a machine.
- Browser-only: cannot import daily while closed.
- The owner's Mac: free, but works only while awake and reachable from the phone.

## Consequences

One backup covers everything. The server is a single point of failure. A new version stops the old containers first, so expect a few seconds without the app; interrupted analysis resumes (NFR-2). Coolify's volume survives updates but is not a backup, so our own nightly encrypted backup is still required, made with SQLite's backup function rather than by copying a live file. Growing to many users would need a different database and queue.

## Verification and follow-ups

Part B measured a median of 12.5 s per game on an Apple M3 at the larger budget; repeat on the Coolify server (AC-16). Still unknown: where Coolify runs, and that server's processor type, cores, memory and disk. Check that Compose deployments and volumes behave as described on the installed Coolify version ([deployment](https://coolify.io/docs/core/build-deployment-model), [storage](https://coolify.io/docs/services/configuration/persistent-storage)).

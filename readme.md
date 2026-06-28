# Student Union Voting System
**A full-stack election platform engineered for one non-negotiable requirement: a vote count an institution can defend.**

---

## Context & Scale

Most student union elections run on paper ballots, Google Forms, or WhatsApp polls — none of which can prevent duplicate voting, none of which leave a verifiable trail if a result is contested, and none of which scale past a few hundred voters without manual reconciliation.

This system was built to solve the actual hard problem in digital voting: not the UI, but the *integrity layer* — guaranteeing one vote per person, per category, with a tamper-evident record of every action taken on the system.

## Engineering Decisions

**PostgreSQL with a `UNIQUE(voter_id, contest_id)` constraint, not application-level checks** — Duplicate-vote prevention is enforced at the database layer, not just in app logic. This means even a bug in the request-handling code can't produce a double vote — the database itself rejects it. For an election system, that's the difference between "we trust the code" and "the data structure makes fraud structurally impossible."

**UUID primary keys over auto-incrementing integers** — Sequential IDs leak information (how many users exist, how many votes have been cast in real time, in what order). UUIDs close that side-channel, which matters when the system is tallying something as sensitive as an election.

**A dedicated `audit_logs` table, decoupled from the votes table** — Every administrative action is recorded separately from the vote data itself, so the audit trail can't be altered by anything that touches voting records. This is the same separation-of-concerns principle used in financial systems: the ledger and the activity log are never the same table.

**Passport.js session auth with bcrypt, not a roll-your-own auth layer** — Password hashing and session management use battle-tested libraries rather than custom crypto, which is the right call for anything handling credentials — home-grown auth is one of the most common sources of real-world breaches.

**Helmet + Morgan in the request pipeline** — Security headers and request logging are wired in at the framework level, not bolted on later. It's a small detail that signals the system was built with production hardening in mind from day one, not retrofitted after the fact.

## Status & Roadmap

This system currently runs in a controlled local/staging environment and is deployment-ready on request — the architecture has no local-only dependencies blocking a move to a hosted environment (Render, Railway, or AWS). Planned upgrades include JWT-based auth for distributed deployments, WebSocket-driven live result updates, and a mobile-first frontend rebuild.

This isn't a UI exercise. It's a demonstration of how to engineer a voting system where the *database schema itself* — not just the application code — is the thing enforcing fairness.

---

**Stack:** Node.js · Express · PostgreSQL · Passport.js · bcrypt · Helmet · Morgan
**Status:** Functional, locally deployed · Production deployment available on request

# Full SU Voting System

[![Deployment checks](https://github.com/EloraPeter/Full-SU-Voting-System/actions/workflows/deployment-checks.yml/badge.svg)](https://github.com/EloraPeter/Full-SU-Voting-System/actions/workflows/deployment-checks.yml)

An election management application for student unions, with a static web client, Node.js/Express API, and PostgreSQL database. It supports voter accounts, category-based ballots, contestant management, admin pages, and activity logs.

## Run locally or as a single hosted stack

The Docker Compose setup runs the web client, API, and PostgreSQL together. It can run on a developer machine or on a Docker-capable cloud host.

1. Install Docker Engine or Docker Desktop with Compose.
2. Copy `.env.example` to `.env` and replace both example secrets. Hex values avoid URL-escaping issues in the database connection string.
   ```sh
   cp .env.example .env
   openssl rand -hex 32
   ```
   Use one generated value for `POSTGRES_PASSWORD` and a separate one for `SESSION_SECRET`.
3. For a hosted deployment, set `ALLOWED_ORIGINS` to the public HTTPS origin and configure the hosting platform to terminate TLS in front of the web service.
4. Start the stack:
   ```sh
   docker compose up --build -d
   ```
5. Open `http://localhost:8080` locally, or the configured public host.

Stop it with `docker compose down`. Database files persist in the `postgres-data` volume; `docker compose down -v` permanently deletes that volume. Back up the database volume before upgrades or maintenance.

The included SQL initializes a new database only. It does not migrate an existing database. For standalone backend development, configure `DATABASE_URL`, `SESSION_SECRET`, and `ALLOWED_ORIGINS`. Set `DATABASE_SSL=true` if your database provider requires TLS. For frontend development details, see [the frontend guide](SU-voting-frontend-master/DEVELOPMENT.md). To run the static frontend separately, update `SU-voting-frontend-master/config.js` with your API origin and allow that origin in the backend.

## Deployment boundaries

This Compose deployment is a single application/API instance with a single PostgreSQL service. It is a portable starting point for cloud hosting and local installation; high availability, automated database backups, managed secrets, monitoring, and multi-instance session storage must be configured for a particular institution before production use. The app's current session store is process-local, so do not horizontally scale the API until a shared session store is added.

Electronic elections affect real institutional decisions. Before using this software for a binding election, institutions should commission an independent security and accessibility review, validate voter eligibility and ballot secrecy requirements, rehearse backup/restore and incident procedures, and conduct a controlled pilot. The codebase does not claim certification or guarantee end-to-end verifiability.

## Security notes

- Set unique secrets per deployment. Production startup rejects a missing `SESSION_SECRET`.
- Keep PostgreSQL private; Compose does not publish its port to the host.
- Use HTTPS and a narrowly scoped `ALLOWED_ORIGINS` list.
- The repository's SQL migration enforces a unique voter/contestant vote pair. Application logic also checks one vote per voter per category; review concurrency and ballot-change behavior against each institution's election rules before use.
- Do not commit `.env`, voter exports, database backups, or production logs.

## Repository layout

- `SU-voting-frontend-master/` — student and admin web pages
- `SU-voting-backend-master/` — API, database schema, and backend container
- `docker-compose.yml`, `nginx.conf` — unified local/hosted deployment
- `.env.example` — deployment variable template

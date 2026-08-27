# Changes: Structured Logging and Environment Configuration

## Overview

This change set stabilizes the Roommate Wars project without changing its expense-splitting feature set. The backend now validates its runtime contract before listening, emits machine-readable JSON logs for application events and HTTP requests, and propagates a request ID through logs and error responses. The frontend now receives its API base URL through Vite configuration rather than embedding a localhost fallback in the component.

## Issues found

| Area | Before | Impact |
| --- | --- | --- |
| Request visibility | Morgan was imported but never registered as Express middleware. | Incoming method, route, status, and duration data was unavailable. |
| Application logging | Controllers used vague `console.log` statements such as “Fetching all...” and “Roommate fail”. | Logs could not reliably identify the event, request, resource, or failure cause. |
| Configuration | The backend port was hardcoded to `3000`, while Prisma's datasource had no environment-backed URL in the schema. | Deployments could not choose their port and Prisma generation failed without a datasource URL. |
| Startup behavior | The server started without checking required configuration. | A deployment could appear healthy while being unable to use its database. |
| Frontend configuration | The React component contained a hardcoded `http://localhost:3000` fallback. | The client silently targeted the wrong API when deployed elsewhere. |
| Documentation and safety | No complete environment contract or repository-level ignore rules existed in the challenge folder. | New contributors had to guess required variables, and local files could be committed accidentally. |

## Implementation

### Structured logging

A centralized `server/src/logger.js` module writes JSON objects with an ISO timestamp, severity level, event name, and contextual fields. Errors are serialized with their name, message, and stack trace so failures remain searchable without losing diagnostic detail.

Morgan is now registered with a custom JSON formatter. Each completed request records the request ID, HTTP method, URL, status, response duration, and content length. A request-ID middleware accepts an incoming `X-Request-Id` when present or creates a UUID, returns it in the response header, and makes it available to controllers.

The controllers now record meaningful events such as `expense_created`, `expenses_listed`, `balances_calculated`, and their corresponding failure events. Error responses include the request ID so a user report can be correlated directly with server logs.

### Environment configuration and fail-fast startup

`server/src/config.js` loads dotenv values, validates `DATABASE_URL` and `PORT`, rejects invalid port values, and exits with a JSON `fatal` event when the configuration contract is not satisfied. The runtime port, environment name, and Prisma datasource are now environment-backed. The Prisma schema explicitly uses `env("DATABASE_URL")`, which also fixes `prisma generate` for Prisma 5.

The committed `server/.env.example` and `client/.env.example` files document safe placeholder values. The client reads `VITE_API_URL` through `client/src/config.js` and fails clearly when that variable is absent. The local `.env` file, dependencies, build output, logs, databases, and OS files are excluded by `.gitignore`.

## Verification

The following checks were run in the challenge directory:

| Check | Result |
| --- | --- |
| `npm install --prefix server --no-audit --no-fund` | Passed. |
| `npm install --prefix client --no-audit --no-fund` | Passed. |
| `DATABASE_URL=... npm run prisma:generate --prefix server` | Passed after wiring the datasource to `env("DATABASE_URL")`. |
| `npm run build --prefix client` | Passed. |
| Start without `DATABASE_URL` and `PORT` | Exited with code 1 and emitted a structured `startup_configuration_error` event listing the missing variables. |
| Start with valid environment values | Passed; emitted `server_started` with the configured port and environment. |
| Request with unavailable local PostgreSQL | Returned HTTP 500 with `X-Request-Id`, emitted a structured controller error containing the Prisma failure, and emitted a structured Morgan request-completion log. |
| Source scan for `console.log`, `console.error`, and `console.warn` | No runtime usages remain in the backend or frontend source. |

A live database was not available in the sandbox, so the endpoint smoke test intentionally verified the failure path rather than claiming a successful database transaction. With PostgreSQL running, use the normal Prisma migration command from the README and the same `.env` contract.

## Run locally

```bash
cd server
cp .env.example .env
# Replace DATABASE_URL with a reachable PostgreSQL connection string.
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

In a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

The implementation stays within the existing Express, Prisma, Morgan, and Vite structure and does not add a logging framework or unrelated product features.

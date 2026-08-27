# Roommate Expense Wars

Roommate Expense Wars is a small full-stack expense tracker. The client is a Vite/React application, and the server is an Express/Prisma API.

## Project structure

- `server/`: Express + Prisma backend with structured JSON logging and fail-fast configuration validation.
- `client/`: React/Vite frontend configured through `VITE_API_URL`.
- `Changes.md`: Investigation notes, implementation details, and verification evidence.

## Backend setup

```bash
cd server
cp .env.example .env
# Set DATABASE_URL to a reachable PostgreSQL database.
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The backend requires `DATABASE_URL` and `PORT`. It exits before listening if either variable is missing or if `PORT` is outside the valid TCP range. Runtime logs are JSON objects with timestamps, levels, event names, request IDs, and relevant context.

## Frontend setup

```bash
cd client
cp .env.example .env
# Set VITE_API_URL to the running Express API, for example http://localhost:3000.
npm install
npm run dev
```

The client does not embed a production API URL. It reads `VITE_API_URL` through `client/src/config.js` and reports a clear configuration error when the variable is absent.

## Verification

From the project root, the frontend can be checked with `npm run build --prefix client`, and the backend Prisma client can be regenerated with `DATABASE_URL=... npm run prisma:generate --prefix server`. See `Changes.md` for the complete verification record and the limitations of running database smoke tests without a local PostgreSQL instance.

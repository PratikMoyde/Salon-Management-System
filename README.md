# Salon CRM Backend

Multi-tenant Salon CRM API (assessment slice): **RBAC**, **subscription gating**, **appointment conflicts**, **tenant isolation**, and **geo-fencing** — all enforced server-side for a React web panel and React Native app.

## Tech stack

- Node.js ≥20, Express 5, TypeScript (strict)
- MongoDB + Mongoose
- JWT + bcrypt, Zod validation
- Vitest + Supertest
- Dev: `tsx watch` (`npm run dev`)

## Prerequisites

- Node.js 20+
- MongoDB reachable locally
- npm 10+

## Setup & run

```bash
cp .env.example .env   # edit JWT_SECRET / MONGODB_URI if needed
npm install
npm run seed           # demo dataset + prints credentials & geo test coords
npm run dev            # http://localhost:4000
```

Production-style:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | `development` \| `test` \| `production` | `development` |
| `PORT` | HTTP port | `4000` |
| `MONGODB_URI` | Mongo connection string | required |
| `JWT_SECRET` | ≥16 chars | required |
| `JWT_EXPIRY` | Token lifetime | `7d` |
| `BCRYPT_SALT_ROUNDS` | Hash cost | `10` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window | `900000` |
| `RATE_LIMIT_MAX` | Max requests / window | `200` |
| `CORS_ORIGIN` | Comma-separated browser origins | `http://localhost:5173,...` |
| `SALON_DEFAULT_LATITUDE` | Seed salon lat | `19.076` |
| `SALON_DEFAULT_LONGITUDE` | Seed salon lng | `72.8777` |
| `SALON_DEFAULT_ALLOWED_RADIUS` | Geofence meters | `200` |
| `SALON_DEFAULT_OPENING_HOUR` | `HH:mm` | `09:00` |
| `SALON_DEFAULT_CLOSING_HOUR` | `HH:mm` | `20:00` |

## Commands

```bash
npm run dev      # hot reload
npm run build    # tsc → dist/
npm start        # node dist/server.js
npm run seed     # reseed demo DB
npm test         # Vitest
npm run lint     # ESLint
```

## Run with the web frontend

The companion frontend repo (`Salon`) expects this API at `http://localhost:4000`.

1. Start MongoDB (or set `MONGODB_URI`).
2. `npm install && npm run seed && npm run dev` in this repo.
3. In the frontend: `cp .env.example .env` (`VITE_API_URL=http://localhost:4000`), then `npm install && npm run dev` (`http://localhost:5173`).
4. CORS allows the Vite origin via `CORS_ORIGIN`. JWT is sent as `Authorization: Bearer` (not cookies).

Frontend README has the same steps plus seeded credentials.

## Test credentials (after seed)

| Role | Email | Password |
|---|---|---|
| SUPER_ADMIN | `superadmin@salon.test` | `Password123!` |
| SALON_OWNER | `owner@salon.test` | `Password123!` |
| RECEPTIONIST | `receptionist@salon.test` | `Password123!` |

## Seed dataset

- Salon **Glow Studio** (hours 09:00–20:00)
- Plan **Starter**
- Services: Haircut 30m, Facial 60m, Hair Color 120m
- Staff: Alex (linked to receptionist), Sam
- Clients: Jamie, Priya
- Sample appointments on **2030-08-15**, including Alex **10:00–10:30** Haircut (`CONFIRMED`) — re-POSTing the same slot → `STAFF_CONFLICT`

### Geo test coordinates (radius 200m)

| | latitude | longitude |
|---|---|---|
| Salon / INSIDE | `19.076` | `72.8777` |
| OUTSIDE (~330m N) | `19.079` | `72.8777` |

## Architecture (brief)

```
Helmet → CORS → JSON → Morgan → rate-limit
  → Zod validate → JWT auth → requireRole → tenant salonId → subscription gate
  → controller → service → MongoDB
```

`salonId` always comes from the JWT — never from body/query/params for salon users.

Full detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Assumptions & limitations

- Assumptions: [docs/ASSUMPTIONS.md](docs/ASSUMPTIONS.md)
- No payments, notifications, refresh tokens, check-out flow, or complex reporting
- With more time: OpenAPI from Zod, refresh tokens, per-route rate limits, richer weekly schedules, attendance history UI APIs

## Documentation index

- [ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [API_REFERENCE.md](docs/API_REFERENCE.md)
- [RBAC.md](docs/RBAC.md)
- [DATA_MODELS.md](docs/DATA_MODELS.md)
- [SUBSCRIPTION_LOGIC.md](docs/SUBSCRIPTION_LOGIC.md)
- [APPOINTMENT_LOGIC.md](docs/APPOINTMENT_LOGIC.md)
- [GEOFENCING.md](docs/GEOFENCING.md)
- [SECURITY.md](docs/SECURITY.md)
- [ASSUMPTIONS.md](docs/ASSUMPTIONS.md)
- [IMPLEMENTATION_PROGRESS.md](docs/IMPLEMENTATION_PROGRESS.md)

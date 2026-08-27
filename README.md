# Salon CRM — Web Frontend

Multi-tenant Salon CRM web application built with React, TypeScript, Vite, and Material UI. Consumes a separate Node.js + Express + MongoDB backend REST API. Designed to coexist later with a React Native mobile client.

## Tech stack

- React 19 + TypeScript (strict)
- Vite
- Material UI (MUI)
- React Router
- Axios
- React Hook Form + Zod
- Vitest + React Testing Library

## Prerequisites

- Node.js 20+ (developed on Node 22)
- npm 10+
- MongoDB locally (or a reachable `MONGODB_URI`)
- Companion backend repo `SalonBackend` on port `4000`

## Installation

```bash
npm install
cp .env.example .env
```

## Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend REST base URL (no trailing slash, no `/api/v1`) | `http://localhost:4000` |

`src/config/env.ts` throws at startup if `VITE_API_URL` is missing. Only public configuration belongs in `VITE_*` variables. Never put MongoDB URIs, JWT secrets, or private credentials in the frontend.

## Local Development

Run the backend and this frontend together:

1. Start MongoDB locally (or point `MONGODB_URI` at a running instance).
2. In the **backend** repo (`SalonBackend`):

   ```bash
   cd SalonBackend
   cp .env.example .env   # edit JWT_SECRET / MONGODB_URI if needed
   npm install
   npm run seed           # demo dataset + prints credentials
   npm run dev            # http://localhost:4000  (GET /health)
   ```

3. In this **frontend** repo:

   ```bash
   cd Salon
   cp .env.example .env   # VITE_API_URL=http://localhost:4000
   npm install
   npm run dev            # http://localhost:5173
   ```

4. Confirm the browser on `http://localhost:5173` can reach `http://localhost:4000` with no CORS errors. The backend allow-list is `CORS_ORIGIN` (defaults include `http://localhost:5173`). Auth uses `Authorization: Bearer <token>` (not cookies).

See the backend README for the same sequence from the API side.

## Scripts

```bash
npm run dev          # start Vite dev server (http://localhost:5173)
npm run build        # typecheck + production build
npm run preview      # preview production build
npm run test         # run Vitest once
npm run test:watch   # Vitest watch mode
npm run typecheck    # TypeScript project references check
npm run lint         # ESLint
```

## Backend API configuration

The Axios client in `src/api/client.ts` reads `VITE_API_URL` via `src/config/env.ts`. Verified against the live backend:

- `POST /auth/login`, `GET /auth/me`
- `GET /dashboard`
- `GET|POST /appointments`, `PATCH /appointments/:id/status`
- `GET|POST /clients`
- `GET /staff`, `POST /staff` (API only; no staff UI)
- `GET /services`
- `GET /subscription`, `GET /subscription-history`
- `GET|POST /plans`, `PUT /plans/:id`
- `GET /salons`, `POST /salons/:id/subscription`
- `GET /attendance/today`, `POST /attendance/check-in` (check-in is mobile/curl)

All feature API modules must use this shared client.

## Test credentials

Pulled from the backend seed (`SalonBackend/src/seed/seed.ts`). Password for all: `Password123!`

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | `superadmin@salon.test` | `Password123!` |
| Salon Owner | `owner@salon.test` | `Password123!` |
| Receptionist | `receptionist@salon.test` | `Password123!` |

Credentials are not hardcoded in the UI.

## Role overview

| Role | Primary areas |
| --- | --- |
| `SUPER_ADMIN` | Dashboard, Plans, Salons, Subscription History |
| `SALON_OWNER` | Dashboard, Appointments, Clients, Subscription |
| `RECEPTIONIST` | Dashboard, Appointments, Clients |

Frontend role navigation is **UX-only**. Backend authorization is authoritative.

## Available pages

| Route | Auth | Roles (UX) | Status |
| --- | --- | --- | --- |
| `/login` | Public | — | Working login form |
| `/dashboard` | Required | All authenticated | Owner/receptionist metrics; Super Admin platform empty state |
| `/appointments` | Required | Owner, Receptionist | List + create dialog |
| `/clients` | Required | Owner, Receptionist | List + create dialog |
| `/subscription` | Required | Owner | Plan, price, status, dates, limits |
| `/admin/plans` | Required | Super Admin | List + create/edit dialog |
| `/admin/salons` | Required | Super Admin | List + assign/renew/upgrade |
| `/admin/subscription-history` | Required | Super Admin | Cross-salon history list |
| `/forbidden` | Required | — | Access denied |
| `*` | Required | — | Not found |

## Architecture summary

- `src/api` — Axios client + feature API modules (auth, dashboard, appointments, clients, staff, services, subscription, plans, salons, attendance)
- `src/pages` — route-level screens
- `src/components` — reusable UI (including `admin/`)
- `src/layouts` — authenticated shell (header + sidebar + content)
- `src/routes` — `ProtectedRoute`, `RoleRoute`, `AppRoutes`
- `src/context` — `AuthContext` (login, logout, session restore), `ToastProvider` (snackbars)
- `src/types` — API-facing DTO types
- `docs/` — submission documentation

See `docs/ARCHITECTURE.md` for details.

## Known limitations

See [Known limitations](docs/KNOWN_LIMITATIONS.md) for the full list. Highlights:

- Live API calls require a running backend at `VITE_API_URL` (`http://localhost:4000`).
- Auth, CRM, and Super Admin tests mock the API client; live checks are manual / curl.
- Frontend RBAC is UX-only; backend authorization is authoritative.
- Appointment create sends `{ client, service, staff, date, startTime }` only.
- No staff-management screen (`POST /staff` is seed-only in the web panel).
- **No React Native / mobile app** was built. Geo check-in is a mobile flow; verify `POST /attendance/check-in` with curl/Postman.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Integration](docs/API_INTEGRATION.md)
- [UI Flow](docs/UI_FLOW.md)
- [RBAC](docs/RBAC.md)
- [Components](docs/COMPONENTS.md)
- [Types](docs/TYPES.md)
- [Security](docs/SECURITY.md)
- [Assumptions](docs/ASSUMPTIONS.md)
- [Known limitations](docs/KNOWN_LIMITATIONS.md)
- [Implementation Progress](docs/IMPLEMENTATION_PROGRESS.md)

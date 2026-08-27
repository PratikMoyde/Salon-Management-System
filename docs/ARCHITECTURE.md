# Architecture

## Folder structure

```
src/
  config/         env.ts, db.ts
  models/         User, Salon, Plan, SubscriptionHistory, Client, Staff, Service, Appointment, Attendance
  middleware/     auth, role, tenant, subscription, validate (Zod), error
  controllers/    auth, plan, salon, subscription, client, staff, service, appointment, attendance, dashboard
  routes/         mounted at `/` and `/api`
  services/       subscription.service, appointment.service, geo.service
  utils/          hash, jwt, apiError, apiResponse, asyncHandler, haversine, time
  types/          enums, auth.types, express.d.ts
  seed/           seed.ts
  app.ts
  server.ts
docs/             source-of-truth documentation
tests/            Vitest + Supertest
```

## Request lifecycle

1. `helmet` → `cors` → `express.json` (1mb)
2. `morgan` request log (method/path/status — no bodies/tokens) + global `rateLimit` (skipped in `test`)
3. Route match (`/health`, `/auth`, `/plans`, … or `/api/*` alias)
4. Per-route: `validate` (Zod) → `authenticate` → `requireRole` → `attachTenantSalonId` → `requireActiveSubscription` (as applicable)
5. Controller → service (business rules) → MongoDB
6. Success: `sendSuccess` → `{ success: true, message, data }`
7. Failure: `ApiError` → `errorHandler` → `{ success: false, error, message }`
8. Unmatched routes → `NOT_FOUND`; unexpected → `INTERNAL_ERROR` (no stack in response)

## Middleware chain

```
helmet → cors → json → morgan → rateLimit
  → route
    → validate(schema)?
    → authenticate?
    → requireRole(...roles)?
    → attachTenantSalonId?
    → requireActiveSubscription?
    → controller
  → notFoundHandler → errorHandler
```

## Auth flow

1. `POST /auth/login` verifies bcrypt hash; returns JWT + user (`id`, `name`, `email`, `role`, `salonId`).
2. JWT payload: `{ userId, role, salonId }` (`salonId: null` for Super Admin).
3. `authenticate` verifies Bearer token, reloads user (`isActive`, role), sets `req.user`.
4. Salon-scoped routes set `req.salonId` from JWT only via `attachTenantSalonId`.

## Error handling

Known codes: `SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `STAFF_CONFLICT`, `OUT_OF_RANGE`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, plus fallback `INTERNAL_ERROR`.

Production responses never include stack traces or Zod `details`.

## Tenant isolation

- Every salon-scoped document has `salonId`.
- Controllers/services filter by JWT `salonId`.
- Client-supplied `salonId` / salon geo / radius on check-in or appointments is rejected or ignored.
- Super Admin alone operates across salons (plans, salon list, assign subscription, history).

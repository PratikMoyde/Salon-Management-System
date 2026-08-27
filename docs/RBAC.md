# RBAC

Roles: `SUPER_ADMIN`, `SALON_OWNER`, `RECEPTIONIST`.

Enforcement is server-side via `authenticate` + `requireRole(...)` on every protected route. Frontend hiding is not trusted.

## Middleware

| Middleware | File | Behavior |
|---|---|---|
| `authenticate` | `auth.middleware.ts` | Verifies Bearer JWT, loads user, sets `req.user` |
| `requireRole(...roles)` | `role.middleware.ts` | 403 `FORBIDDEN` if role not allowed |
| `attachTenantSalonId` | `tenant.middleware.ts` | Sets `req.salonId` from JWT only |
| `requireActiveSubscription` | `subscription.middleware.ts` | 403 `SUBSCRIPTION_EXPIRED` for salon users when plan expired |

## Capability matrix (enforced)

| Capability | Endpoint | SUPER_ADMIN | SALON_OWNER | RECEPTIONIST | Middleware |
|---|---|---|---|---|---|
| Login | `POST /auth/login` | ✓ | ✓ | ✓ | public + Zod |
| Me | `GET /auth/me` | ✓ | ✓ | ✓ | `authenticate` |
| Create/list/update plans | `/plans` | ✓ | ✗ | ✗ | auth + `requireRole('SUPER_ADMIN')` |
| List salons | `GET /salons` | ✓ | ✗ | ✗ | auth + SUPER_ADMIN |
| Assign/renew/upgrade | `POST /salons/:id/subscription` | ✓ | ✗ | ✗ | auth + SUPER_ADMIN |
| Subscription history | `GET /subscription-history` | ✓ | ✗ | ✗ | auth + SUPER_ADMIN |
| Own subscription | `GET /subscription` | ✗ | ✓ | ✗ | auth + OWNER + tenant |
| Dashboard | `GET /dashboard` | ✓ (cross-salon) | ✓ | ✓ | auth + role; salon users + tenant + active sub |
| Clients | `/clients` | ✗ | ✓ | ✓ | auth + role + tenant + active sub |
| List staff | `GET /staff` | ✗ | ✓ | ✓ | auth + role + tenant + active sub |
| Create staff | `POST /staff` | ✗ | ✓ | ✗ | auth + OWNER + tenant + active sub + limit |
| List services | `GET /services` | ✗ | ✓ | ✓ | auth + role + tenant + active sub |
| Appointments | `/appointments` | ✗ | ✓ | ✓ | auth + role + tenant + active sub + conflict rules |
| Check-in / today | `/attendance/*` | ✗ | ✓ | ✓ | auth + role + tenant (Haversine server-side) |

## Rules

1. Never accept `role` or `salonId` from the client body for authorization.
2. JWT payload: `{ userId, role, salonId }` (`salonId: null` for Super Admin).
3. Receptionist cannot mutate subscriptions, plans, or create staff.
4. Wrong-role access returns `403` with `error: "FORBIDDEN"`.

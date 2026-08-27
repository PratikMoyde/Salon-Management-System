# Security

## JWT

- Signed with `JWT_SECRET`; payload `{ userId, role, salonId }`.
- Verified on protected routes; user re-loaded for `isActive` + role consistency.
- Invalid/missing/expired → `401 UNAUTHORIZED`.

## Passwords

- bcrypt (`BCRYPT_SALT_ROUNDS`); `passwordHash` is `select: false`.
- Login failures use a generic message (no user enumeration detail).
- Passwords are never written to morgan logs (bodies not logged).

## Tenant isolation

- `attachTenantSalonId` copies salon id from JWT only.
- Salon-scoped queries always include that `salonId`.
- Spoofed `salonId` / salon coordinates / `allowedRadius` on attendance are rejected (`VALIDATION_ERROR`) or unused.

## RBAC

- `requireRole(...roles)` on every protected domain route (see `RBAC.md`).
- Wrong role → `403 FORBIDDEN` (verified by API tests).

## Input validation

- Zod on all mutating routes; query schemas on appointment list + subscription-history.
- Failures → `400 VALIDATION_ERROR`.

## Hardening in scope

| Control | Status |
|---|---|
| Helmet | Yes |
| CORS | Helmet + explicit `CORS_ORIGIN` allow-list (Vite local origins). JWT via `Authorization` header, not cookies. `Cross-Origin-Resource-Policy: cross-origin` so the browser can read API responses. No wildcard `*` with credentials. |
| JSON body limit 1mb | Yes |
| Global rate limit | Yes (`RATE_LIMIT_*`, disabled in test) |
| Morgan request logging | Yes (no bodies/tokens) |
| Safe error responses | Yes (no stacks in responses) |

## Out of scope

- OAuth / SSO, refresh-token rotation, CSRF for cookie sessions
- WAF / IP allowlists, advanced audit trails
- Payment PCI, email verification
- Per-route rate limits, request body redaction middleware beyond not logging bodies

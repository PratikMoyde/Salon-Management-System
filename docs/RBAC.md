# RBAC (Role-Based Access Control)

## Principle

**Frontend RBAC is UX-only. Backend RBAC is authoritative.**

Hiding a menu item or blocking a route in React does not grant security. Every sensitive API call must still be authorized by the server using the JWT and server-side role / salon scope.

## Roles

### SUPER_ADMIN

Sees:

- Dashboard
- Plans (`/admin/plans`)
- Salons (`/admin/salons`)
- Subscription History (`/admin/subscription-history`)

Does not see Appointments, Clients, or Subscription.

### SALON_OWNER

Sees:

- Dashboard
- Appointments
- Clients
- Subscription

Does not see Super Admin sections (Plans, Salons, Subscription History).

### RECEPTIONIST

Sees:

- Dashboard
- Appointments
- Clients

Does not see Subscription or any Super Admin sections.

## Frontend enforcement points

| Mechanism | File | Purpose |
| --- | --- | --- |
| Nav filtering | `src/constants/navigation.ts` + `AppSidebar` | Hide unavailable links |
| `ProtectedRoute` | `src/routes/ProtectedRoute.tsx` | Require session → else `/login` |
| `RoleRoute` | `src/routes/RoleRoute.tsx` | Require role → else `/forbidden` |

These guards are enabled. They remain a UX convenience; the backend still enforces every protected endpoint.

## HTTP 403 vs UX `/forbidden`

| Case | What the user sees |
| --- | --- |
| Wrong role opens a deep link (e.g. receptionist → `/subscription`) | `RoleRoute` → `/forbidden` (Access denied) |
| Authenticated API returns `403` with `SUBSCRIPTION_EXPIRED` / `PLAN_LIMIT_REACHED` | Mapped business message in the dialog or `ErrorState` |
| Authenticated API returns a generic `403` | “You do not have permission to perform this action.” |

Hiding a menu item does not replace either of these. The JWT and server-side role / salon scope remain authoritative.

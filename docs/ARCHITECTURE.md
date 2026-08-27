# Architecture

## Overview

The Salon CRM web frontend is a single-page React application. It presents a professional admin dashboard UX and delegates all authorization, tenancy, subscription, and booking business rules to the backend REST API.

```
Browser
  └─ React App (Vite)
       ├─ ThemeProvider (MUI)
       ├─ AuthProvider
       └─ BrowserRouter
            └─ AppRoutes
                 ├─ /login → LoginPage
                 └─ ProtectedRoute → AppLayout
                      ├─ AppHeader
                      ├─ AppSidebar
                      └─ Outlet → Page
                           └─ API modules → apiClient (Axios) → Backend
```

## Routing

Defined in `src/routes/AppRoutes.tsx`.

| Path | Guard | Page |
| --- | --- | --- |
| `/login` | Public | `LoginPage` |
| `/dashboard` | Protected (+ all roles later) | `DashboardPage` |
| `/appointments` | Protected + Role | `AppointmentsPage` |
| `/clients` | Protected + Role | `ClientsPage` |
| `/subscription` | Protected + Role (owner) | `SubscriptionPage` |
| `/admin/plans` | Protected + Role (super admin) | `PlansPage` |
| `/admin/salons` | Protected + Role (super admin) | `SalonsPage` |
| `/admin/subscription-history` | Protected + Role (super admin) | `SubscriptionHistoryPage` |
| `/forbidden` | Protected | `ForbiddenPage` |
| `*` | Protected | `NotFoundPage` |

Task 1: `ProtectedRoute` and `RoleRoute` scaffolded (enforcement deferred).
Task 2: Both guards are enforced. Unauthenticated → `/login`. Wrong role → `/forbidden`.
Task 3: Owner and receptionist CRM pages consume dashboard, appointment, client, staff, service, subscription, and attendance-today APIs.
Task 4: Super Admin plans, salons, and subscription-history pages consume plan/salon/subscription-history APIs. Owner and receptionist cannot open `/admin/*` (UX `RoleRoute`).
Task 5: Shared polish — `ToastProvider` snackbars, table skeletons, logout confirmation, skip link, session-expiry toast on `salon:unauthorized`, mapped network/409 errors.
Task 6: Live backend integration — paths, bodies, and DTOs match `SalonBackend` (port 4000, flat lists, `{ client, service, staff, date, startTime }`).

## Authentication flow

```
Open app → Auth initialization → Existing token in sessionStorage?
  No  → /login
  Yes → GET /auth/me
         ├─ success → Authenticated user → role-aware AppLayout
         └─ failure → clear token → /login
```

Login:

```
LoginPage → AuthContext.login → POST /auth/login
  → store JWT (sessionStorage) → set user → navigate
```

On HTTP 401 (except login): `notifySessionExpired()` clears the token, dispatches `salon:unauthorized`. AuthContext logs out, ToastProvider shows “Your session has expired. Please login again.”, `ProtectedRoute` redirects to `/login`.

## API client flow

1. Page/hook calls a function in `src/api/*.api.ts`.
2. That module uses `apiClient` from `src/api/client.ts`.
3. Request interceptor attaches `Authorization: Bearer <token>` when present.
4. Response interceptor clears session on 401 (skips `/auth/login`).
5. Errors are mapped with `src/utils/error.utils.ts` for safe UI messages.

## Component hierarchy

```
App
 └─ ToastProvider (Snackbar)
     └─ AuthProvider
          └─ AppRoutes
              ├─ /login → LoginPage
              └─ ProtectedRoute → AppLayout
                  ├─ SkipLink
                  ├─ AppHeader (title, user, logout + confirm)
                  ├─ AppSidebar (role-filtered nav)
                  └─ Outlet → RoleRoute? → Page
```

## Page structure

Pages live under `src/pages/` by domain. Shared chrome stays in `layouts/` and `components/layout/`.

## State management

- **Auth**: React Context (`AuthContext`) + `useAuth`
- **Toasts**: React Context (`ToastProvider`) + `useToast`
- **Local UI**: component `useState`
- **Server data**: `useAsyncResource` + feature API modules (no Redux / React Query)

## Role-aware navigation

`src/constants/navigation.ts` defines which roles see which sidebar items. Filtering is UX-only. Unauthenticated users see no nav items (they cannot reach `AppLayout` without auth).

## Error handling

- Page-level: `TableSkeleton` / `DashboardSkeleton` / `DetailSkeleton`, `EmptyState`, `ErrorState`
- Mutations: dialog `Alert` for field/API errors; `ToastProvider` Snackbar for success and session expiry
- Shared mapping: `getErrorMessage` / `toApiError` (`src/utils/error.utils.ts`)
- HTTP 401 (non-login): `notifySessionExpired()` → clear JWT → `salon:unauthorized` → AuthContext logout + warning toast → `ProtectedRoute` → `/login`
- Never render raw Axios errors or stack traces

## Frontend / backend boundary

| Concern | Owner |
| --- | --- |
| JWT validation, permissions, tenancy | Backend |
| Subscription validity, plan limits | Backend |
| Appointment conflicts, staff availability, salon hours | Backend |
| Display role-specific nav / forms | Frontend (UX) |
| Client-side field validation (email format, required) | Frontend (UX) |

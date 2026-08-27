# Implementation Progress

## Task 1 — Project Foundation

**Status:** Completed

**Completed:**

- Converted Vite React scaffold to TypeScript (strict)
- Installed MUI, React Router, Axios, React Hook Form, Zod, Vitest, Testing Library
- Environment config (`VITE_API_URL`) + `src/config/env.ts`
- Central Axios client with auth header + 401 handling hook
- MUI theme (professional admin palette)
- `AppLayout` with header + responsive sidebar
- Reusable `LoadingState`, `EmptyState`, `ErrorState`, `PageLoader`, `StatusChip`, `ConfirmDialog`
- Route structure for all required placeholder pages
- Documentation suite under `docs/` + root `README.md`

**Files:** (see Task 1 commit history / prior section in git if needed)

**Tests:** Foundation tests later superseded/extended by Task 2 auth suite.

**Notes:** Foundation complete; auth wired in Task 2.

---

## Task 2 — Authentication + RBAC

**Status:** Completed

**Completed:**

- `loginApi` / `getCurrentUserApi` against `POST /auth/login` and `GET /auth/me`
- `AuthContext` login, logout, session restore (`sessionStorage` + `/auth/me`)
- Login page with React Hook Form + Zod
- Enabled `ProtectedRoute` and `RoleRoute` (UX-only; backend remains authoritative)
- Role-aware sidebar for SUPER_ADMIN, SALON_OWNER, RECEPTIONIST
- 401 interceptor skips login failures; clears session for other 401s
- Error mapping supports backend `error` string codes + login-specific 401 copy
- Auth/RBAC integration tests for all three roles, logout, restore, forbidden gate

**Files:**

- `src/api/auth.api.ts`, `src/api/client.ts`
- `src/context/AuthContext.tsx`, `src/hooks/useAuth.ts`
- `src/pages/LoginPage.tsx`
- `src/routes/ProtectedRoute.tsx`, `src/routes/RoleRoute.tsx`, `src/routes/AppRoutes.tsx`
- `src/constants/navigation.ts`, `src/components/layout/AppSidebar.tsx`, `src/components/layout/AppHeader.tsx`
- `src/types/auth.types.ts`, `src/types/api.types.ts`
- `src/utils/auth.utils.ts`, `src/utils/error.utils.ts`, `src/utils/storage.utils.ts`
- `src/auth.integration.test.tsx`, `src/App.test.tsx`, `src/test/*`
- Docs: `README.md`, `docs/API_INTEGRATION.md`, `docs/ARCHITECTURE.md`, `docs/UI_FLOW.md`, `docs/RBAC.md`, `docs/SECURITY.md`, `docs/TYPES.md`, `docs/ASSUMPTIONS.md`, `docs/IMPLEMENTATION_PROGRESS.md`

**Tests:**

- `npm run test` — 25 passed
- `npm run typecheck` — clean
- `npm run build` — succeeded
- `npm run dev` — app serves login / protected redirect

**Notes:**

- Frontend RBAC is UX-only; no pretend security boundary.
- Live backend was not running on the default port during Task 2; auth verified with mocked API + documented contracts.
- Waiting for Task 3. Do not start the next task automatically.

---

## Task 3 — Owner + Receptionist CRM

**Status:** Completed

**Completed:**

- Dashboard: today’s appointment count, owner subscription status + end date, attendance when `GET /attendance/today` succeeds
- Appointments: list, loading/empty/error, status chips, create dialog (Client, Service, Staff, Date, Start Time only)
- Clients: list, create (owner + receptionist), loading/empty/error
- Subscription page (owner): plan, price, status, dates, limits/usage
- API modules: dashboard, appointments, clients, staff, services, subscription status, attendance today
- Error mapping for `STAFF_CONFLICT`, `SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `VALIDATION_ERROR` (no client-side conflict engine)
- Super Admin dashboard remains a platform empty state (`GET /dashboard` is tenant-only)

**Files:**

- `src/api/dashboard.api.ts`, `appointment.api.ts`, `client.api.ts`, `staff.api.ts`, `service.api.ts`, `subscription.api.ts`, `attendance.api.ts`, `http.ts`
- `src/pages/dashboard/DashboardPage.tsx`, `appointments/AppointmentsPage.tsx`, `clients/ClientsPage.tsx`, `subscription/SubscriptionPage.tsx`
- `src/components/appointments/AppointmentFormDialog.tsx`, `clients/ClientFormDialog.tsx`, `common/PageHeader.tsx`
- `src/hooks/useAsyncResource.ts`, `src/utils/entity.utils.ts`, `src/utils/date.utils.ts`, `src/utils/error.utils.ts`
- `src/types/*` (appointment, client, staff, service, plan, subscription, dashboard, attendance)
- `src/crm.integration.test.tsx`, `src/test/apiMocks.ts`, `src/auth.integration.test.tsx`
- Docs: `README.md`, `docs/API_INTEGRATION.md`, `docs/UI_FLOW.md`, `docs/TYPES.md`, `docs/COMPONENTS.md`, `docs/ARCHITECTURE.md`, `docs/ASSUMPTIONS.md`, `docs/SECURITY.md`, `docs/IMPLEMENTATION_PROGRESS.md`

**Tests:**

- `npm run test` — 38 passed
- `npm run typecheck` — clean
- `npm run lint` — clean
- `npm run build` — succeeded
- `npm run dev` — Vite serves the app at `http://localhost:5175/` (HTTP 200 on `/login`, `/dashboard`, `/appointments`, `/clients`, `/subscription`)

**Notes:**

- Create-appointment payload is `{ clientId, staffId, serviceId, startTime }` only.
- Receptionist cannot open `/subscription` (existing UX `RoleRoute`); dashboard does not call `/subscriptions/status` for that role.
- Live backend was not required for tests (API client mocked). Waiting for Task 4. Do not start the next task automatically.

---

## Task 4 — Super Admin

**Status:** Completed

**Completed:**

- Plans (`/admin/plans`): list (Name, Price, Duration, Maximum Staff, Maximum Appointments, Status), create, edit with React Hook Form + Zod
- Salons (`/admin/salons`): list (Salon, Owner, Current Plan, Subscription Status, Subscription End Date) + Manage subscription (`ASSIGN` / `RENEW` / `UPGRADE` via `POST /salons/:salonId/subscription`)
- Subscription History (`/admin/subscription-history`): cross-salon list with Action chips (ASSIGN, RENEW, UPGRADE)
- API modules: `plan.api.ts`, `salon.api.ts`, `listSubscriptionHistoryApi`; `putApi` helper
- Owner and receptionist cannot open `/admin/*` (existing UX `RoleRoute` + integration tests)

**Files:**

- `src/api/plan.api.ts`, `salon.api.ts`, `subscription.api.ts`, `http.ts`
- `src/pages/admin/PlansPage.tsx`, `SalonsPage.tsx`, `SubscriptionHistoryPage.tsx`
- `src/components/admin/PlanFormDialog.tsx`, `SalonSubscriptionDialog.tsx`
- `src/components/common/StatusChip.tsx` (subscription action colors/labels)
- `src/types/plan.types.ts`, `salon.types.ts`, `subscription.types.ts`
- `src/utils/plan.utils.ts`, `salon.utils.ts`
- `src/constants/subscriptionAction.ts`
- `src/admin.integration.test.tsx`, `src/utils/plan.utils.test.ts`
- Docs: `README.md`, `docs/API_INTEGRATION.md`, `docs/UI_FLOW.md`, `docs/TYPES.md`, `docs/COMPONENTS.md`, `docs/ASSUMPTIONS.md`, `docs/RBAC.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PROGRESS.md`

**Tests:**

- `npm run test` — 47 passed
- `npm run typecheck` — clean
- `npm run lint` — clean
- `npm run build` — succeeded
- `npm run dev` — Vite serves the app (HTTP 200 on `/login`, `/admin/plans`, `/admin/salons`, `/admin/subscription-history`)

**Notes:**

- Frontend RBAC remains UX-only; backend authorization is authoritative.
- Plan create derives backend-required `slug` / `description` from the name.
- Admin history joins plan price/name when history items only return ids; requires `GET /salons` to discover salon ids for `?salonId=` history queries.
- Waiting for Task 5. Do not start the next task automatically.

---

## Task 5 — Final polish + testing

**Status:** Completed

**Completed:**

- Centralized error mapping: network/timeout, generic 409, `OUTSIDE_WORKING_HOURS`; 401 still session-expired except on login
- `ToastProvider` Snackbar for successful mutations and session expiry (`salon:unauthorized`)
- Table / dashboard / subscription skeletons; empty and error states retained
- `DataTable` (sticky header, horizontal scroll, row hover); responsive column hiding
- Accessibility: skip link, main landmark, required fields, dialog labels, heading hierarchy, status chips with text
- Form UX: autoFocus, `noValidate` + Zod, submitting disabled state, full-screen dialogs on `sm`
- Logout `ConfirmDialog`; session expiry interceptor + toast + redirect
- Vitest + RTL coverage for login validation, logout confirm/cancel, 401 event, appointment validation/success/loading, clients empty/403, expired subscription, Axios 401 interceptor
- README, ARCHITECTURE, API_INTEGRATION, RBAC, ASSUMPTIONS, KNOWN_LIMITATIONS, COMPONENTS, UI_FLOW, SECURITY, IMPLEMENTATION_PROGRESS

**Files:**

- `src/context/ToastContext.tsx`, `src/hooks/useToast.ts`, `src/hooks/useMobileDialog.ts`
- `src/api/client.ts`, `src/constants/events.ts`, `src/utils/error.utils.ts`
- `src/components/common/{DataTable,Skeletons,SkipLink,ConfirmDialog}.tsx`
- `src/layouts/AppLayout.tsx`, `src/components/layout/AppHeader.tsx`, pages and form dialogs
- `src/auth.integration.test.tsx`, `src/crm.integration.test.tsx`, `src/api/client.test.ts`
- Docs under `docs/` + `README.md`

**Tests:**

- `npm run test` — 62 passed
- `npm run typecheck` — clean
- `npm run lint` — clean
- `npm run build` — succeeded

**Notes:**

- Frontend is complete against the Task 5 acceptance criteria. Live API E2E still depends on a running backend.
- Frontend RBAC remains UX-only.

---

## Task 6 — Connect frontend to the live backend API

**Status:** Completed

**Verified against** `SalonBackend` at `http://localhost:4000` (no `/api/v1` prefix).

**Already correct:**

- Axios `Authorization: Bearer` from `sessionStorage`; 401 interceptor skips `/auth/login` and redirects via `salon:unauthorized`
- Role-aware nav + `RoleRoute` UX gates (receptionist cannot open Plans/Salons/Subscription)
- Login form + session restore via `/auth/me`
- Error mapping for `SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `STAFF_CONFLICT`, `VALIDATION_ERROR`, `401`, `404`, `500`

**Fixed to match live backend (source of truth):**

- `VITE_API_URL` required (`env.ts` throws if missing); `.env` / `.env.example` point at `http://localhost:4000`
- Backend CORS: explicit `CORS_ORIGIN` allow-list (Vite origins), credentials enabled, no `*`
- Auth: `GET /auth/me` data is the user object; `AuthUser` is `{ id, name, email, role, salonId }` with no first/last-name coercion
- Appointments: `{ client, service, staff, date, startTime }`; lists are flat arrays; added `PATCH /appointments/:id/status`
- Plans: `{ name, price, durationInDays, maxStaff, maxAppointments }` (dropped `slug` / `priceMonthly`)
- Subscription: `GET /subscription` and `GET /subscription-history` (not `/subscriptions/...`)
- Dashboard Super Admin uses the real cross-salon payload instead of an empty state
- Attendance today is `{ checkedIn, status, attendance }`; `POST /attendance/check-in` via curl (no mobile app)
- Seed credentials documented as `*@salon.test` / `Password123!`

**Known limitation called out:** no React Native app; geo check-in verified with curl.

**Tests:**

- `npm run test` — 61 passed
- `npm run typecheck` / `npm run lint` / `npm run build` — clean
- Live API smoke test against `http://localhost:4000` — all checklist endpoints + STAFF_CONFLICT, working hours, geo in/out/missing GPS, RBAC 403s, SUBSCRIPTION_EXPIRED, stale token 401


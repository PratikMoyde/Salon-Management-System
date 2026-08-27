# UI Flow

## Global flow

```
Login → Authentication → Role Detection → Protected Application →
Role-specific Navigation → Page → API Request → Loading → Success / Error
```

## Login

1. User opens `/login` (authenticated users are redirected to `/dashboard`).
2. Submits email + password (React Hook Form + Zod: required email/password, valid email).
3. `AuthContext.login` → `POST /auth/login`.
4. On success: JWT saved in `sessionStorage`, user set in context, navigate to prior route or `/dashboard`.
5. On error: safe mapped message in an alert (invalid credentials / validation).

## Session restore (refresh)

1. App loads → `AuthProvider` reads token from `sessionStorage`.
2. If present → `GET /auth/me`.
3. Success → authenticated UI; failure → clear token → `/login`.

## Logout

1. User clicks **Log out** in the header.
2. `ConfirmDialog` asks for confirmation (`Yes, log out` / `Cancel`).
3. On confirm: token cleared from `sessionStorage`; auth state cleared; navigate to `/login`.

## 401 during authenticated use

1. Axios response interceptor calls `notifySessionExpired()` (skips `/auth/login`).
2. JWT is cleared; `salon:unauthorized` is dispatched.
3. `AuthContext` logs out; `ToastProvider` shows a session-expired warning.
4. `ProtectedRoute` redirects to `/login`.

## Role-specific navigation

After login, sidebar items come from `getNavItemsForRole(user.role)`:

- Super Admin → Dashboard, Plans, Salons, Subscription History
- Owner → Dashboard, Appointments, Clients, Subscription
- Receptionist → Dashboard, Appointments, Clients

Unauthorized deep links hit `RoleRoute` → `/forbidden` (UX only).

## Dashboard

1. After login, user lands on `/dashboard`.
2. **All roles:** `GET /dashboard`.
3. **Super Admin:** cross-salon summary (today’s appointment count + salon cards with subscription status).
4. **Owner / Receptionist:** today’s appointment count. Owner also sees subscription status and end date from the dashboard payload (no extra `/subscription` call on this page).
5. **Owner / Receptionist:** `GET /attendance/today` for the current user’s check-in. If it fails, the dashboard still uses the nested `attendance` object from `GET /dashboard`.

## Appointment creation

1. Owner or receptionist opens `/appointments`.
2. `GET /appointments`, `GET /clients`, `GET /staff`, `GET /services` load in parallel (flat arrays).
3. Loading (table skeleton), empty (“No appointments yet”), and error + retry are handled.
4. Status is changed with a select → `PATCH /appointments/:id/status`.
5. **Create appointment** opens a dialog with: Client, Service, Staff, Date, Start Time.
6. Submit → `POST /appointments` with `{ client, service, staff, date, startTime }`. Salon, duration, and end time are not collected.
7. Backend errors (`STAFF_CONFLICT`, `SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `VALIDATION_ERROR`) appear as an alert in the dialog. Success shows a Snackbar.

## Viewing subscription (owner)

1. Owner opens `/subscription` (receptionist is UX-gated to `/forbidden`).
2. `GET /subscription`.
3. Page shows salon name, plan, price for the plan duration, status chip, start/end dates, and max staff / max appointments. An expired status also shows a warning alert.

## Clients

1. Owner or receptionist opens `/clients`.
2. `GET /clients` → list / loading / empty / error.
3. **Create client** (supported for both roles) → dialog (name, phone, optional email/notes) → `POST /clients`. Tenant `salonId` is not sent.

## Super Admin plan management

1. Super Admin opens `/admin/plans` (owner/receptionist are UX-gated to `/forbidden`).
2. `GET /plans` → list (Name, Price, Duration, Maximum Staff, Maximum Appointments, Status).
3. **Create plan** / **Edit** opens a dialog (React Hook Form + Zod): Name, Price, Duration in Days, Maximum Staff, Maximum Appointments.
4. Create → `POST /plans` with `{ name, price, durationInDays, maxStaff, maxAppointments }`. Edit → `PUT /plans/:id`.
5. Backend validation remains authoritative; API errors show in the dialog alert.

## Super Admin salon / subscription management

1. Super Admin opens `/admin/salons`.
2. `GET /salons` → list (Salon, Address, Current Plan, Subscription Status, Subscription End Date).
3. **Manage subscription** opens a dialog: Action (`ASSIGN` / `RENEW` / `UPGRADE`) + Plan.
4. Submit → `POST /salons/:id/subscription` with `{ planId, action }`. Dates and history writes are backend-owned.

## Super Admin subscription history

1. Super Admin opens `/admin/subscription-history`.
2. `GET /salons` + `GET /subscription-history` (optional `salonId`).
3. Table columns: Salon, Plan, Action (chip), Start Date, End Date, Price, Created At.
4. Action chips: ASSIGN / RENEW / UPGRADE.

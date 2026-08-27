# API Integration

Verified against the live Salon CRM backend (`SalonBackend`) running at `http://localhost:4000`.

Base URL: `VITE_API_URL` (required; example `http://localhost:4000`)

Client: `src/api/client.ts`

The backend mounts the same router at `/` and `/api`. This frontend uses the unprefixed paths (e.g. `POST /auth/login`). There is **no** `/api/v1` prefix.

Lists are **flat arrays**. The backend does not paginate.

---

## Auth

### `POST /auth/login`

| Item | Value |
| --- | --- |
| Auth required | No |
| Request | `{ email: string; password: string }` |
| Response `data` | `{ token: string; user: AuthUser }` |
| Module | `src/api/auth.api.ts` → `loginApi` |
| Errors | `401 UNAUTHORIZED` invalid credentials |

`AuthUser`: `{ id, name, email, role, salonId }` where `salonId` is `string \| null` and `role` is `SUPER_ADMIN \| SALON_OWNER \| RECEPTIONIST`.

Example success `data.user`:

```json
{
  "id": "...",
  "name": "Salon Owner",
  "email": "owner@salon.test",
  "role": "SALON_OWNER",
  "salonId": "..."
}
```

### `GET /auth/me`

| Item | Value |
| --- | --- |
| Auth required | Bearer JWT |
| Response `data` | `AuthUser` (the user object itself — **not** nested under `user`) |
| Module | `src/api/auth.api.ts` → `getCurrentUserApi` |
| Used for | Session restore after refresh |

---

## Health (backend sanity, not called by the UI)

### `GET /health`

Public. `{ success, data: { status, service, timestamp } }`.

---

## Dashboard

### `GET /dashboard`

| Item | Value |
| --- | --- |
| Auth | Yes |
| Roles | `SUPER_ADMIN`, `SALON_OWNER`, `RECEPTIONIST` |
| Module | `src/api/dashboard.api.ts` → `getDashboardApi` |

Tenant `data`:

```json
{
  "role": "SALON_OWNER",
  "scope": "salon",
  "salonId": "...",
  "todayAppointmentCount": 0,
  "subscription": {
    "status": "ACTIVE",
    "subscriptionStartDate": "...",
    "subscriptionEndDate": "...",
    "currentPlan": { "id": "...", "name": "Starter", "price": 999, "durationInDays": 30, "maxStaff": 5, "maxAppointments": 200 }
  },
  "attendance": { "status": "NOT_YET", "checkedIn": false, "staffId": null }
}
```

Super Admin `data`: `{ role: "SUPER_ADMIN", scope: "cross-salon", todayAppointmentCount, salons[], attendance: { status: "NOT_APPLICABLE" } }`.

---

## Appointments

### `GET /appointments`

| Item | Value |
| --- | --- |
| Roles | `SALON_OWNER`, `RECEPTIONIST` + active subscription |
| Query | optional `date` (`YYYY-MM-DD`), `status` |
| Response `data` | `Appointment[]` |
| Module | `listAppointmentsApi` |

Populated list items use `client` / `service` / `staff` (often `{ _id, name, ... }`), plus `date` (`YYYY-MM-DD`) and `startTime` (`HH:mm`).

### `POST /appointments`

| Item | Value |
| --- | --- |
| Roles | `SALON_OWNER`, `RECEPTIONIST` + active subscription |
| Request | `{ client, service, staff, date, startTime, notes? }` |
| Module | `createAppointmentApi` |
| Errors | `400 VALIDATION_ERROR` (including outside working hours), `403 SUBSCRIPTION_EXPIRED`, `403 PLAN_LIMIT_REACHED`, `409 STAFF_CONFLICT` |

The frontend **does not** send `salonId`, `duration`, or `endTime`. Date is `YYYY-MM-DD`; startTime is `HH:mm`.

```json
{
  "client": "507f1f77bcf86cd799439011",
  "service": "507f1f77bcf86cd799439013",
  "staff": "507f1f77bcf86cd799439012",
  "date": "2030-08-15",
  "startTime": "11:00"
}
```

### `PATCH /appointments/:id/status`

| Item | Value |
| --- | --- |
| Roles | `SALON_OWNER`, `RECEPTIONIST` + active subscription |
| Request | `{ status: PENDING \| CONFIRMED \| CANCELLED \| COMPLETED }` |
| Module | `updateAppointmentStatusApi` |
| UI | Appointments table status select |

---

## Clients

### `GET /clients` / `POST /clients`

| Item | Value |
| --- | --- |
| Roles | `SALON_OWNER`, `RECEPTIONIST` + active subscription |
| List | `Client[]` |
| Create body | `{ name, phone, email?, notes? }` — no `salonId` |
| Extra (backend, unused by UI) | `GET /clients/:id` |

---

## Staff

### `GET /staff`

Dropdown on Create Appointment. Flat `Staff[]` with `name` (not first/last).

### `POST /staff`

`SALON_OWNER` only. Body `{ name, phone?, email?, specialties? }`. **No staff-management screen** — seed-only in the web panel (`createStaffApi` exists for completeness).

---

## Services

### `GET /services`

All authenticated salon users (owner/receptionist) + active subscription. Flat `Service[]`. Used by Create Appointment.

---

## Subscription

### `GET /subscription`

| Item | Value |
| --- | --- |
| Roles | `SALON_OWNER` |
| Module | `getSubscriptionStatusApi` |
| Notes | Not gated by active subscription. Receptionist → `403 FORBIDDEN`. |

`currentPlan` uses `price` and `durationInDays` (not `priceMonthly` / `durationDays`). No usage counters.

### `GET /subscription-history`

| Item | Value |
| --- | --- |
| Roles | `SUPER_ADMIN` |
| Query | optional `salonId` |
| Response | flat array; `planId` is populated `{ _id, name, price }` |

---

## Attendance

### `GET /attendance/today`

Current user’s today record: `{ checkedIn, status: CHECKED_IN \| NOT_YET, attendance }`. Owner/receptionist. Used on the dashboard.

### `POST /attendance/check-in`

Body `{ latitude, longitude }` only. Owner/receptionist. Primarily mobile — verified via curl. Errors: `400 VALIDATION_ERROR` (missing GPS), `403 OUT_OF_RANGE`.

---

## Plans / Salons (admin)

### `GET|POST /plans` · `PUT /plans/:id`

Create body: `{ name, price, durationInDays, maxStaff, maxAppointments, description?, features? }`. No `slug`. List is a flat array.

### `GET /salons`

Flat array including `address`, geo, hours, `currentPlan`, subscription dates/status. No owner field.

### `POST /salons/:id/subscription`

Body `{ planId, action?: ASSIGN \| RENEW \| UPGRADE, notes? }`.

---

## Common error codes (verified)

| HTTP / `error` | UI mapping |
| --- | --- |
| `401` (session) | Your session has expired. Please login again. |
| `401` (login form) | Backend message (typically “Invalid email or password.”) |
| `403 SUBSCRIPTION_EXPIRED` | Your subscription has expired. Please contact the administrator. |
| `403 PLAN_LIMIT_REACHED` | Your current plan limit has been reached. |
| `409 STAFF_CONFLICT` | This staff member is already booked during this time. |
| `403 OUT_OF_RANGE` | Backend message, otherwise out-of-radius copy |
| `400 VALIDATION_ERROR` | Backend `message` (working hours, Zod, missing GPS, etc.) |
| `403 FORBIDDEN` | You do not have permission to perform this action. |
| `404 NOT_FOUND` | The requested data was not found. |
| `500 INTERNAL_ERROR` | Something went wrong. Please try again. |

Working-hours rejection is `400 VALIDATION_ERROR` (not a separate `OUTSIDE_WORKING_HOURS` code).

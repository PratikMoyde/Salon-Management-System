# API Reference

Base paths work at `/…` and `/api/…`.

**Success:** `{ "success": true, "message": string, "data": … }`  
**Error:** `{ "success": false, "error": "CODE", "message": string }`  
(`details` may appear in non-production for validation failures.)

---

## Public

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | No | Service info |
| GET | `/health` | No | Health payload |
| GET | `/api/health` | No | Same via alias |

---

## Auth

| Method | Path | Auth | Roles | Body / query |
|---|---|---|---|---|
| POST | `/auth/login` | No | — | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | Bearer | any | Current user |

---

## Plans (SUPER_ADMIN)

| Method | Path | Body |
|---|---|---|
| POST | `/plans` | `{ name, price, durationInDays, maxStaff, maxAppointments, description?, features? }` |
| GET | `/plans` | — |
| PUT | `/plans/:id` | partial + `isActive?` |

---

## Salons (SUPER_ADMIN)

| Method | Path | Body |
|---|---|---|
| GET | `/salons` | — |
| POST | `/salons/:id/subscription` | `{ planId, action?: ASSIGN\|RENEW\|UPGRADE, notes? }` |

---

## Subscription

| Method | Path | Roles | Query |
|---|---|---|---|
| GET | `/subscription` | SALON_OWNER | — |
| GET | `/subscription-history` | SUPER_ADMIN | `salonId?` |

---

## Clients / Staff / Services

| Method | Path | Roles | Notes |
|---|---|---|---|
| GET/POST | `/clients` | OWNER, RECEPTIONIST | Active subscription |
| GET | `/clients/:id` | OWNER, RECEPTIONIST | Tenant filtered |
| GET | `/staff` | OWNER, RECEPTIONIST | |
| POST | `/staff` | OWNER | + staff plan limit |
| GET | `/services` | OWNER, RECEPTIONIST | Seeded Haircut/Facial/Hair Color |

---

## Appointments (OWNER, RECEPTIONIST + active subscription)

| Method | Path | Body / query |
|---|---|---|
| POST | `/appointments` | `{ client, service, staff, date, startTime, notes? }` — **no** `endTime`/`salonId` |
| GET | `/appointments` | `date?`, `status?` |
| PATCH | `/appointments/:id/status` | `{ status }` |

---

## Attendance (OWNER, RECEPTIONIST)

| Method | Path | Body |
|---|---|---|
| POST | `/attendance/check-in` | `{ latitude, longitude }` only |
| GET | `/attendance/today` | — |

---

## Dashboard

| Method | Path | Roles |
|---|---|---|
| GET | `/dashboard` | SUPER_ADMIN (cross-salon), OWNER, RECEPTIONIST (salon + active sub) |

---

## Error codes

| Code | HTTP |
|---|---|
| `VALIDATION_ERROR` | 400 |
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `SUBSCRIPTION_EXPIRED` | 403 |
| `PLAN_LIMIT_REACHED` | 403 |
| `OUT_OF_RANGE` | 403 |
| `NOT_FOUND` | 404 |
| `STAFF_CONFLICT` | 409 |
| `INTERNAL_ERROR` | 500 |

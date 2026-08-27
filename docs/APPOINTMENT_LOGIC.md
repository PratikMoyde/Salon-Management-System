# Appointment Logic

## Create flow (`POST /appointments`)

Body (accepted): `client`, `service`, `staff`, `date` (`YYYY-MM-DD`), `startTime` (`HH:mm`), optional `notes`.

**Rejected from client:** `endTime`, `salonId` (Zod `.strict()` + explicit check).

Server derives:

1. `salonId` from JWT (`attachTenantSalonId`)
2. `endTime` = `startTime` + service `durationMinutes`

Default status: `PENDING`.

## Validation rules (in order)

1. **Active subscription** — `assertActiveSubscription` → `SUBSCRIPTION_EXPIRED` (403)
2. **Plan appointment limit** — `assertAppointmentLimit` → `PLAN_LIMIT_REACHED` (403)  
   Period = current subscription window (`subscriptionStartDate`–`subscriptionEndDate`); counts non-cancelled appointments whose `date` falls in that window.
3. **Tenant ownership** — client, service, staff must exist with matching `salonId` → `NOT_FOUND` if foreign
4. **Working hours** — `[startTime, endTime)` fully inside salon `[openingHour, closingHour]` (defaults **09:00–20:00**) → `VALIDATION_ERROR` (400)
5. **Staff conflict** — see below → `STAFF_CONFLICT` (409)

## Conflict detection

Half-open intervals `[start, end)`:

```
overlaps ⇔ startA < endB && startB < endA
```

- Partial overlap (10:00–11:00 vs 10:30–11:30) → **conflict**
- Back-to-back (10:00–10:30 vs 10:30–11:00) → **allowed**
- Cancelled appointments (`status: CANCELLED`) are **excluded** from checks

Exact error message:

```json
{
  "success": false,
  "error": "STAFF_CONFLICT",
  "message": "Staff member already has an active appointment during this time."
}
```

## List / status

- `GET /appointments?date=YYYY-MM-DD&status=PENDING|…` — salon-scoped
- `PATCH /appointments/:id/status` — `{ status }` one of `PENDING | CONFIRMED | CANCELLED | COMPLETED`  
  Cancelling frees the slot for new bookings.

## Roles

| Action | OWNER | RECEPTIONIST |
|---|---|---|
| Create / list / status update | ✓ | ✓ |
| Plans / subscription assign | ✗ | ✗ |

Implemented in `src/services/appointment.service.ts` and `src/utils/time.util.ts`.

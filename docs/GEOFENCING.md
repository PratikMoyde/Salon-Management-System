# Geofencing

## Overview

Staff / salon users check in via `POST /attendance/check-in` with device GPS.
The server loads the salon’s stored `latitude`, `longitude`, and `allowedRadius` from MongoDB using the JWT `salonId`. **Never** trust client-supplied salon coordinates, radius, or an “inside” boolean.

## Haversine

Implemented in `src/utils/haversine.util.ts`:

- Earth radius: **6,371,000 m**
- Returns great-circle distance in **meters**
- Unit-tested with identical points (0 m) and a 0.001° latitude offset (~111 m)

## Check-in rules

| Case | Result |
|---|---|
| `distance ≤ allowedRadius` | `201` — create `Attendance` (`CHECKED_IN`) with `userId`, `salonId`, coords, `distance`, `timestamp` (`checkInAt`) |
| `distance > allowedRadius` | `403` `OUT_OF_RANGE` — **no record persisted** |
| Missing / invalid lat/lng | `400` `VALIDATION_ERROR` |
| Already checked in today | `200` — return existing record (idempotent) |

Exact out-of-range payload:

```json
{
  "success": false,
  "error": "OUT_OF_RANGE",
  "message": "You are outside the salon's check-in radius."
}
```

### Decision: rejected attempts are not logged

Out-of-range check-ins do **not** create an Attendance row (including no `OUT_OF_RANGE` status row). Only successful check-ins are stored. This avoids polluting attendance history with failed GPS attempts.

## Today status

`GET /attendance/today` — current user’s check-in for the UTC calendar day (used by dashboards).

## Seed geo (default)

| Field | Value |
|---|---|
| latitude | `19.076` |
| longitude | `72.8777` |
| allowedRadius | `200` m |

Mobile test coords (printed by `npm run seed`):

- **Inside:** `{ "latitude": 19.076, "longitude": 72.8777 }`
- **Outside:** `{ "latitude": 19.079, "longitude": 72.8777 }` (~330 m north)

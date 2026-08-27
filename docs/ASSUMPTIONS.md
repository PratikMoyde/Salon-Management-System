# Assumptions

Consolidated assumptions across Tasks 1–5. Task prompts override these when they conflict.

1. **Single location per salon** — no Branch model; lat/long/`allowedRadius` and hours live on `Salon`.
2. **Working hours** — `openingHour` / `closingHour` as daily `HH:mm` (default **09:00–20:00**).
3. **Dates / times** — appointment `date` = UTC midnight for `YYYY-MM-DD`; `startTime`/`endTime` = salon wall-clock `HH:mm` (no IANA TZ in this slice).
4. **Interval semantics** — half-open `[start, end)` so back-to-back slots do not conflict.
5. **One active subscription per salon** — assign/renew/upgrade updates salon fields and appends `SubscriptionHistory`.
6. **subscriptionStatus** — derived from `subscriptionEndDate`: `ACTIVE` | `EXPIRED` | `NONE`.
7. **maxAppointments period** — current subscription window `[subscriptionStartDate, subscriptionEndDate]`; count non-cancelled appointments whose `date` falls in that window.
8. **Cancelled appointments** — excluded from conflict checks and from appointment plan counts.
9. **Status updates** — any appointment enum status may be set via PATCH (no extra state machine).
10. **Out-of-range check-ins** — **not persisted** (no Attendance row on `OUT_OF_RANGE`).
11. **Attendance identity** — keyed by `userId` + salon; optional `staff` link when a Staff profile exists.
12. **Super Admin dashboard** — cross-salon summary; attendance `NOT_APPLICABLE`.
13. **Receptionist** — appointments + clients + attendance + list staff/services; cannot manage plans, assign subscriptions, or create staff.
14. **API paths** — primary at `/…` with `/api/…` alias.
15. **Seed wipe** — destructive reseed of demo collections (not production-safe).
16. **Rate limiting** — global only; returns JSON error shape when exceeded.
17. **CORS** — explicit frontend origins (`CORS_ORIGIN`), not `*`. JWT is sent as `Authorization: Bearer`.
18. **Error codes** — master-prompt set + `INTERNAL_ERROR` for unexpected failures.

# Known Limitations

Honest constraints of this frontend. These are not bugs to paper over in the UI.

## Runtime

- The app is frontend-only. Live data requires a running backend at `VITE_API_URL` (`http://localhost:4000` for the companion `SalonBackend`).
- Automated tests mock the Axios client. They do not replace end-to-end checks against a live API.
- JWT is stored in `sessionStorage`. It is cleared on tab close, logout, and HTTP 401, but it is still readable by same-origin XSS. HttpOnly cookies would need a backend change.

## Auth and RBAC

- Sidebar filters, `ProtectedRoute`, and `RoleRoute` are **UX-only**. The backend remains the security boundary for every API call.
- Super Admin `GET /dashboard` returns a cross-salon summary (not tenant CRM metrics).

## Appointments and clients

- Create appointment sends `{ client, service, staff, date, startTime }` only. Salon, duration, and end time are backend-owned.
- Staff conflict, working hours, subscription expiry, and plan limits are **not** computed in React. The UI posts the payload and displays the mapped API error.
- Lists are unpaginated flat arrays (matching the backend).
- Clients cannot be edited or deleted in this frontend (no matching product requirement).
- There is **no staff-management UI**. `POST /staff` exists on the API (owner-only) and is seed-only for the web panel.

## Super Admin

- Plan create/update uses `{ name, price, durationInDays, maxStaff, maxAppointments }` (no `slug`).
- Salon list has no owner field; the table shows address instead.
- Subscription history is a single `GET /subscription-history` (optional `salonId`); salon names are joined from `GET /salons`.

## Attendance / mobile

- **No React Native mobile app was built.** Geo-fenced check-in (`POST /attendance/check-in`) is specified as a mobile flow. The web dashboard only displays `GET /attendance/today`. Check-in must be verified with curl/Postman until a mobile client exists.
- Attendance on the owner/receptionist dashboard: if `GET /attendance/today` fails, the dashboard still renders using the attendance object embedded in `GET /dashboard`.

## UI

- Layout is desktop-first. Tables scroll horizontally on small screens; some columns hide below `sm` / `md`.
- There is no in-app notification inbox. Success and session-expiry feedback use a Snackbar.

## Out of scope

- React Native / mobile client (explicitly not built)
- Offline mode
- Multi-language i18n
- Dark mode
- Redux / React Query
- Payments, notifications, refresh tokens

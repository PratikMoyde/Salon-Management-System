# Assumptions

Assumptions remaining after live integration against `SalonBackend`. Anything that was previously guessed and then verified is documented in `API_INTEGRATION.md` instead.

1. **API base URL:** The live backend listens on port `4000` with routes at `/` (and `/api`). There is no `/api/v1` prefix. `VITE_API_URL=http://localhost:4000`.
2. **Auth envelope:** Login `data` is `{ token, user }`. `GET /auth/me` `data` **is** the user object (not `{ user }`).
3. **Auth user shape:** `{ id, name, email, role, salonId }`. No `firstName` / `lastName`. The frontend validates this shape and does not coerce extra fields into `name`.
4. **Auth error envelope:** `{ success: false, error: "<CODE>", message: "..." }`.
5. **Token storage:** `sessionStorage`; refresh restores via `/auth/me`. `Authorization: Bearer` header (not cookies).
6. **Seed credentials:** `superadmin@salon.test`, `owner@salon.test`, `receptionist@salon.test` / `Password123!` (from the backend seed script).
7. **Lists:** Flat arrays. No pagination envelope.
8. **Dashboard:** Super Admin receives a cross-salon payload; owner/receptionist receive a salon-scoped payload including nested subscription + attendance.
9. **Dashboard attendance:** `GET /attendance/today` is called for tenant users; Super Admin does not call it (would be `403`).
10. **Plan price display:** `price` formatted with `Intl.NumberFormat` using `INR` for the plan duration (not “monthly”).
11. **Create client:** Both `SALON_OWNER` and `RECEPTIONIST` may `POST /clients`.
12. **Staff UI:** No staff-management screen; staff records come from seed / `GET /staff` for appointment dropdowns.
13. **Desktop-first responsive:** Optimized for desktop/laptop/tablet; mobile drawer supported.
14. **No Redux / React Query:** Context + `useAsyncResource` remains sufficient.
15. **Backend not co-located:** Companion repo is `SalonBackend`. CORS allow-list is `CORS_ORIGIN` on the backend.
16. **Working hours:** Rejected as `400 VALIDATION_ERROR` with a working-hours message (not a dedicated `OUTSIDE_WORKING_HOURS` code).
17. **Toasts:** Successful creates/updates use a Snackbar. Field and API errors stay in the dialog/page.
18. **Logout confirmation:** Header **Log out** opens `ConfirmDialog` before clearing the session.
19. **Skeletons:** List pages use table skeletons; dashboard uses card skeletons; subscription uses a detail skeleton.
20. **Mobile check-in:** Out of scope for this web repo; verified via curl. Flagged in Known Limitations.

# Security

## Authentication handling

- Login uses `POST /auth/login` via `src/api/auth.api.ts`.
- Passwords are never persisted in storage, context, or logs.
- `AuthContext` exposes `user`, `token`, `isAuthenticated`, `isLoading`, `login`, `logout`.
- Session restore uses the JWT from `sessionStorage` and validates it with `GET /auth/me`.

## Token handling

**Choice:** JWT stored in `sessionStorage` under `salon_crm_auth_token` (`src/utils/storage.utils.ts`).

**Session behavior:**

| Event | Behavior |
| --- | --- |
| Successful login | Token written to `sessionStorage`; user set in memory |
| Page refresh (same tab) | Token read → `GET /auth/me` → restore user or clear session |
| Tab / browser session end | `sessionStorage` cleared by the browser |
| Logout | Token cleared; React auth state cleared; navigate to `/login` |
| HTTP 401 (non-login) | Token cleared; `salon:unauthorized`; AuthContext logout; session-expired toast; `ProtectedRoute` sends user to `/login` |
| Failed login (401) | Token is **not** cleared via interceptor; form shows invalid-credentials message |

**Tradeoffs:**

| Approach | Pros | Cons |
| --- | --- | --- |
| `sessionStorage` (chosen) | Clears when the tab/session ends; better than long-lived `localStorage` for abandoned sessions | Still readable by XSS in the same origin; not HttpOnly |
| `localStorage` | Survives tab close | Longer-lived XSS window |
| Memory only | No persistence XSS surface for at-rest token | Lost on refresh |
| HttpOnly cookie | Best XSS resistance for token | Requires backend cookie design / CSRF strategy |

Frontend storage is **not inherently secure**. Mitigations: minimize XSS, use HTTPS, short JWT TTL on the backend, clear token on logout and 401.

## Protected routes

`ProtectedRoute` / `RoleRoute` improve UX only. They do not replace backend authorization.

## Role-aware navigation

Sidebar filters by role when a user is present. Users must not be trusted to supply their own role / salonId via arbitrary browser input for security decisions.

## API error handling

`getErrorMessage` maps status/codes to safe strings (supports backend `error` string codes including `STAFF_CONFLICT`, `SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `OUT_OF_RANGE`, `VALIDATION_ERROR`, plus network/timeout failures). Raw Axios errors, stack traces, and backend internals are not shown in the UI. Login 401 uses credential messaging rather than “session expired”. Mutation failures stay in the form; session expiry uses a Snackbar. Working-hours rejection is `VALIDATION_ERROR` (backend message).

## Sensitive data

- No MongoDB URI, JWT secret, or private credentials in the frontend.
- Only public config via `VITE_API_URL`.
- Avoid `dangerouslySetInnerHTML` unless absolutely required (not used).

## Frontend / backend security boundary

The browser may display role-specific UI. The API decides whether an action is allowed, which salon is in scope, whether a subscription is active, and whether booking rules pass.

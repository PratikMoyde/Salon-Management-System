# Types

Frontend types model **API-facing DTOs** from the live backend, not MongoDB documents.

## Core files

| File | Contents |
| --- | --- |
| `api.types.ts` | `ApiResponse`, `ApiError`, `ApiErrorPayload` |
| `auth.types.ts` | `UserRole`, `AuthUser`, `LoginRequest`, `LoginResponseData`, `AuthSession` |
| `appointment.types.ts` | `Appointment`, `CreateAppointmentRequest`, `EntityRef` (`client`/`service`/`staff`) |
| `client.types.ts` | `Client`, `CreateClientRequest` |
| `staff.types.ts` | `Staff`, `CreateStaffRequest` |
| `service.types.ts` | `Service` |
| `plan.types.ts` | `Plan`, `PlanSummary`, `CreatePlanRequest`, `UpdatePlanRequest` |
| `salon.types.ts` | `Salon` |
| `subscription.types.ts` | `SubscriptionStatusView`, `SubscriptionHistory`, `ApplySubscriptionRequest` |
| `dashboard.types.ts` | `DashboardData` (`TenantDashboardData` \| `AdminDashboardData`) |
| `attendance.types.ts` | `AttendanceToday`, `CheckInRequest` |

## Auth

Login `data.user` and `GET /auth/me` `data` match `AuthUser`: `{ id, name, email, role, salonId }`. `parseAuthUser` validates; it does not invent `name` from other fields. `/auth/me` is **not** nested under `user`.

## Lists

All collection endpoints return **flat arrays**. There is no `PaginatedData`.

## Create-appointment contract

`CreateAppointmentRequest` is `{ client, service, staff, date, startTime, notes? }`. It does not include salon, duration, or end time.

## Controlled unions

```ts
type UserRole = "SUPER_ADMIN" | "SALON_OWNER" | "RECEPTIONIST";
type AppointmentStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
type SubscriptionAction = "ASSIGN" | "RENEW" | "UPGRADE";
type SubscriptionStatus = "ACTIVE" | "EXPIRED" | "NONE";
```

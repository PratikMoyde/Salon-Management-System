# Data Models

All models live under `src/models/` and use Mongoose with TypeScript `InferSchemaType`.

## Simplifications vs a full CRM

| Spec idea | Approach | Justification |
|---|---|---|
| Separate `Branch` | **Merged into `Salon`** | Assessment slice needs one location for geo-fencing; `latitude`, `longitude`, `allowedRadius`, hours on `Salon` avoid extra joins. |
| Soft deletes | `isActive` / appointment `status` | Simpler queries for assessment. |

---

## User

| Field | Type | Notes |
|---|---|---|
| name | string | required |
| email | string | unique, lowercase |
| passwordHash | string | `select: false` |
| role | enum | `SUPER_ADMIN` \| `SALON_OWNER` \| `RECEPTIONIST` |
| salonId | ObjectId \| null | null for Super Admin |
| isActive | boolean | default true |
| timestamps | createdAt, updatedAt | |

## Salon

| Field | Type | Notes |
|---|---|---|
| name | string | |
| address | string | |
| latitude | number | required |
| longitude | number | required |
| allowedRadius | number | meters (Task 1 name; was “radius” in master prompt) |
| openingHour | `HH:mm` | |
| closingHour | `HH:mm` | |
| currentPlan | ObjectId → Plan \| null | |
| subscriptionStartDate | Date \| null | |
| subscriptionEndDate | Date \| null | |
| subscriptionStatus | enum | `ACTIVE` \| `EXPIRED` \| `NONE` |
| isActive | boolean | |

## Plan

| Field | Type | Notes |
|---|---|---|
| name | string | unique |
| description | string | |
| price | number | |
| durationInDays | number | Task 2 name (was durationDays in early draft) |
| maxStaff | number | |
| maxAppointments | number | Monthly cap for non-cancelled appointments |
| features | string[] | |
| isActive | boolean | |

## SubscriptionHistory

| Field | Type | Notes |
|---|---|---|
| salonId | ObjectId | indexed |
| planId | ObjectId | |
| action | enum | `ASSIGN` \| `RENEW` \| `UPGRADE` |
| startDate / endDate | Date | |
| price | number | snapshot of plan price |
| performedBy | ObjectId → User | |
| notes | string | |
| createdAt | Date | via timestamps |

## Client

| Field | Type | Notes |
|---|---|---|
| salonId | ObjectId | tenant key |
| name, phone | string | |
| email, notes | string | optional-ish defaults |
| isActive | boolean | |

## Staff

| Field | Type | Notes |
|---|---|---|
| salonId | ObjectId | tenant key |
| name | string | |
| phone, email | string | |
| userId | ObjectId \| null | optional login link |
| specialties | string[] | |
| isActive | boolean | |

## Service

| Field | Type | Notes |
|---|---|---|
| salonId | ObjectId | tenant key |
| name | string | unique per salon |
| durationMinutes | number | |
| price | number | |
| isActive | boolean | |

**Seed services:** Haircut (30), Facial (60), Hair Color (120).

## Appointment

| Field | Type | Notes |
|---|---|---|
| salonId | ObjectId | tenant key |
| client | ObjectId → Client | |
| service | ObjectId → Service | |
| staff | ObjectId → Staff | |
| date | Date | calendar day |
| startTime / endTime | `HH:mm` | |
| status | enum | `PENDING` \| `CONFIRMED` \| `CANCELLED` \| `COMPLETED` |
| notes | string | |

## Attendance

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | who checked in |
| salonId | ObjectId | from JWT |
| staff | ObjectId \| null | optional link if user has Staff profile |
| checkInAt | Date | timestamp |
| checkOutAt | Date \| null | |
| latitude / longitude | number | device GPS at check-in |
| distanceMeters | number | Haversine distance to salon |
| status | enum | successful rows use `CHECKED_IN` (out-of-range attempts are not stored) |

## Relationships (overview)

```
Plan 1──* Salon.currentPlan
Salon 1──* User | Client | Staff | Service | Appointment | Attendance | SubscriptionHistory
Appointment → Client, Service, Staff
Attendance → User (+ optional Staff)
SubscriptionHistory → Plan, User(performedBy)
```

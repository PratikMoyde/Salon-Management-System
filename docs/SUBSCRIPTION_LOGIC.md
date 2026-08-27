# Subscription Logic

## Plan structure

| Field | Meaning |
|---|---|
| `name` | Unique plan name |
| `price` | Plan price (stored on history rows too) |
| `durationInDays` | Length of assign/renew window |
| `maxStaff` | Active staff cap for the salon |
| `maxAppointments` | Non-cancelled appointments per calendar month (UTC month start) |
| `features` | Optional string tags |
| `isActive` | Soft flag for availability |

## Subscription status derivation

Computed from `subscriptionEndDate` (server-side):

| Condition | Status |
|---|---|
| No end date | `NONE` |
| `endDate < now` | `EXPIRED` |
| otherwise | `ACTIVE` |

`refreshSalonSubscriptionStatus` persists derived status onto the Salon document when it changes.

## Assign / renew / upgrade

`POST /salons/:id/subscription` (Super Admin) with `{ planId, action?, notes? }`.

Action resolution if omitted:

| State | Action |
|---|---|
| No current plan / `NONE` | `ASSIGN` |
| Same `planId` | `RENEW` |
| Different `planId` | `UPGRADE` |

On success:

1. Set salon `currentPlan`, `subscriptionStartDate`, `subscriptionEndDate` (`now + durationInDays`), `subscriptionStatus: ACTIVE`
2. Append `SubscriptionHistory`: `salonId`, `planId`, `startDate`, `endDate`, `price`, `action`, `performedBy`, `createdAt` (timestamps)

## Expiry gating

`requireActiveSubscription` / `assertActiveSubscription` on gated salon routes (dashboard, clients, staff, …).

Exact error:

```json
{
  "success": false,
  "error": "SUBSCRIPTION_EXPIRED",
  "message": "Your subscription has expired. Please contact the administrator to renew your plan."
}
```

HTTP **403**.

`GET /subscription` (owner view) is **not** gated so owners can still see expiry and plan details.

## Plan limits

| Limit | When checked | Error |
|---|---|---|
| `maxStaff` | Before `POST /staff` | `403` `PLAN_LIMIT_REACHED` |
| `maxAppointments` | Before `POST /appointments` | `403` `PLAN_LIMIT_REACHED` |

**Billing period for `maxAppointments`:** current salon subscription window  
`[subscriptionStartDate, subscriptionEndDate]`, counting appointments with `status ≠ CANCELLED` whose calendar `date` lies in that range.


## Owner view

`GET /subscription` — current plan, status, dates for the JWT salon only.

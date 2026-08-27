# Components

## Common (`src/components/common/`)

| Component | Purpose |
| --- | --- |
| `LoadingState` | Inline loading indicator with accessible status text |
| `TableSkeleton` / `DashboardSkeleton` / `DetailSkeleton` | Accessible loading placeholders for tables, metric cards, and detail views |
| `DataTable` | Sticky-header, horizontally scrollable table wrapper |
| `EmptyState` | Empty list / no-data message with optional action |
| `ErrorState` | Safe error presentation with optional retry |
| `PageLoader` | Full-viewport loader for auth/bootstrap waits |
| `PageHeader` | Page title (`h2`) with optional description and primary action |
| `StatusChip` | Status label with color **and** text (not color-only) |
| `ConfirmDialog` | Accessible confirmation dialog (logout) |
| `SkipLink` | Keyboard skip-to-main-content control |
| `PlaceholderPage` | Shared placeholder page chrome (unused by current feature pages) |

## Layout (`src/components/layout/`)

| Component | Purpose |
| --- | --- |
| `AppHeader` | Top bar: menu button (mobile), page title, user / role, logout |
| `AppSidebar` | Responsive permanent/temporary drawer navigation |

## Layouts (`src/layouts/`)

| Component | Purpose |
| --- | --- |
| `AppLayout` | Shell composing header, sidebar, and routed content |

## Domain

| Component | Purpose |
| --- | --- |
| `appointments/AppointmentFormDialog` | Create-appointment form: Client, Service, Staff, Date, Start Time |
| `clients/ClientFormDialog` | Create-client form: name, phone, optional email/notes |
| `admin/PlanFormDialog` | Create/edit plan: Name, Price, Duration in Days, Maximum Staff, Maximum Appointments |
| `admin/SalonSubscriptionDialog` | Apply `ASSIGN` / `RENEW` / `UPGRADE` with plan selection |

Login, appointment create, client create, plan create/edit, and salon subscription apply use React Hook Form + Zod. Successful mutations show a Snackbar; API errors stay in the dialog. Dialogs go full-screen below the `sm` breakpoint.

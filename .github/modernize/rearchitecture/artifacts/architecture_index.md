# Architecture Index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global artifacts

- `unit_graph.yaml` — all units read this for route/action boundaries, entrypoints, signatures and dependencies.
- `wire_contracts.yaml` — read contracts for the unit being changed; filter by `unit`.
- `shared_modules.yaml` — read rows whose `used_by_units` contains the assigned unit.
- `cross_unit_state.yaml` — read flows where the unit is the writer or reader. Unmatched/external flows require runtime confirmation.
- `../project-structure.md`, `../tech-stack.md`, `../data-model.md` — current architecture, dependencies and persisted schema.
- No migration boundary is specified: this request is an architecture review/refactor, not a technology migration.

### Unit artifacts

For each unit below, read its behavior, bindings, and decomposition files. Behavior lists current observable outcomes and side effects; bindings list framework/runtime wiring; decomposition contains optional candidates only (`commit: false`).

| Unit | Trigger | Required per-unit artifacts |
|---|---|---|
| `home-route` | `GET /` | `units/home-route/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `dashboard-route` | `GET /dashboard` | `units/dashboard-route/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `sign-in-route` | `GET /sign-in` | `units/sign-in-route/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `sign-up-route` | `GET /sign-up` | `units/sign-up-route/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `auth-api` | Better Auth `/api/auth/[...all]` | `units/auth-api/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `chat-api` | `POST /api/chat` | `units/chat-api/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `account-actions` | exported account server actions | `units/account-actions/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `medicine-actions` | exported catalog/inventory/expiry/supplier server actions | `units/medicine-actions/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `dashboard-shell` | client-side dashboard navigation | `units/dashboard-shell/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `medicine-screen` | dashboard Medicines screen | `units/medicine-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `inventory-screen` | dashboard Inventory screen | `units/inventory-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `expiry-screen` | dashboard Expiry screen | `units/expiry-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `supplier-screen` | dashboard Suppliers screen | `units/supplier-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `reports-screen` | dashboard Reports screen | `units/reports-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `insights-screen` | dashboard AI Insights screen | `units/insights-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |
| `settings-screen` | dashboard Settings screen | `units/settings-screen/behavior.yaml`, `bindings.yaml`, `unit_decomposition.yaml` |

Before completion, report artifacts read, behavior preserved, unresolved design decisions and verification evidence. Do not infer a new service boundary from these candidates; this codebase currently deploys as one Next.js application.

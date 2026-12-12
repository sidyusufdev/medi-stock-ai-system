# Architecture Index

## Implementation Guide

This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.

### Global artifacts

- `unit_graph.yaml` — all units read this for route/action boundaries, entrypoints, signatures and dependencies.
- `wire_contracts.yaml` — read contracts for the unit being changed; filter by `unit`.
- `shared_modules.yaml` — read rows whose `used_by_units` contains the assigned unit.
- `cross_unit_state.yaml` — read flows where the unit is the writer or reader. Unmatched/external flows require runtime confirmation.
- `project-structure.md`, `tech-stack.md`, `data-model.md` — current architecture, dependencies and persisted schema.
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

## Design Evidence for Cleanup

- Keep the deployment as a modular monolith: the source shows one Next.js application and one PostgreSQL database, with no independent service runtime or message boundary.
- `app/actions/medicines.ts` concentrates catalog, stock movement, expiry and supplier actions. Its split candidates are in `units/medicine-actions/unit_decomposition.yaml`; they are not a mandate to add pass-through service/repository classes.
- A stock consistency change should define one transaction around stock mutation plus its movement log, and review undo against intervening movements. Current behavior is recorded in `units/medicine-actions/behavior.yaml`.
- Role bootstrap requires an explicit account-provisioning decision: new users receive `staff`, while catalog/supplier writes require `admin`. No admin provisioning flow is present in the inspected routes/actions. Do not auto-promote users or change existing roles without owner approval.
- These are evidence-backed design findings, not committed architecture decisions. Keep changes scoped to an existing responsibility boundary and avoid wrappers that only forward one call.

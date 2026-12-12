# Project Structure

## Project classification

Full-stack TypeScript web application: Next.js App Router UI, server actions and API routes, PostgreSQL persistence.

## Functional areas

- Authentication: Better Auth endpoint, sign-in/up forms, session-gated home and dashboard.
- Medicine catalog: medicine CRUD UI and server actions, SKU, batch and expiry fields.
- Inventory: stock movements, movement log, low-stock/reorder suggestions and undo.
- Expiry: medicine expiry alerts.
- Supplier directory: supplier CRUD.
- Reporting: client-side inventory, sales and expiry downloads.
- AI insights: chat endpoint and inventory-derived quick summaries.
- User preferences: profile name, theme and alert settings.

## Layers and source counts

| Layer | Source files | Responsibility |
|---|---:|---|
| `app/` | 9 | App Router pages, API routes and server actions |
| `components/` | 26 | Dashboard screens, auth form and reusable UI |
| `lib/` | 5 | Auth clients/configuration, Drizzle database and utilities |
| `hooks/` | 1 | Shared React hook |
| `scripts/` | 1 | Database seed entry point |

Counts are filesystem counts of `.ts`, `.tsx`, `.js`, and `.mjs` files under each directory; generated and dependency directories excluded.

## Runtime entrypoints

- `/`: server page checks Better Auth session; renders sign-in form or dashboard.
- `/dashboard`: server page checks session and renders dashboard.
- `/sign-in`, `/sign-up`: auth form routes.
- `/api/auth/[...all]`: Better Auth HTTP handler.
- `POST /api/chat`: authenticated inventory insight endpoint.
- `app/actions/auth.ts`: server-action surface for account settings and role initialization.
- `app/actions/medicines.ts`: server-action surface for catalog, inventory, expiry and suppliers.
- `scripts/seed.ts`: one-off database seed.

## Architectural shape

The codebase is a single Next.js modular monolith, not a set of independently deployable services. The UI is organized by dashboard screens; persistence and business operations currently sit in server-action files and are called directly by those screens. Drizzle schema and Better Auth are shared infrastructure.

## Configuration and build files

- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`: package scripts, pinned dependency graph and pnpm workspace declaration.
- `next.config.mjs`: Next.js configuration.
- `tsconfig.json`: TypeScript compiler settings and aliases.
- `postcss.config.mjs`, `app/globals.css`: Tailwind/PostCSS and global design tokens.
- `components.json`: UI component generator configuration.
- `lib/auth.ts`: Better Auth server configuration.
- `lib/db/index.ts`, `lib/db/schema.ts`: PostgreSQL pool, Drizzle instance and data schema.
- `.github/modernize/.runtime/agent-hooks/`: repository workflow tooling; not an application runtime layer.

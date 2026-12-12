# Data Model

## Persisted entities

Schema source: `lib/db/schema.ts`. The database is PostgreSQL; IDs are serial integers for application entities and text IDs for Better Auth users/sessions.

- `user`: Better Auth identity; name, unique email, verification and timestamps.
- `session`: token, expiration, client metadata and `userId`.
- `account`: provider/account credentials and token metadata associated by `userId`.
- `verification`: identifier, value and expiration.
- `medicines`: owner `userId`, SKU, category, unit, stock thresholds/current quantity, prices, manufacturer, batch number and expiry date.
- `suppliers`: owner `userId`, contact/address data, payment terms, lead time and rating.
- `inventory_logs`: owner, medicine ID, movement type/quantity, previous/new stock, reference, notes and timestamp.
- `purchases`: owner, medicine/supplier IDs, quantity, unit/total cost, purchase/expiry dates, status, invoice and notes.
- `sales`: owner, medicine ID, quantity, unit/total price, sale date, customer/payment/status/notes.
- `expiry_alerts`: owner, medicine ID, expiry date, quantity, status, severity and calculated days.
- `user_roles`: owner, role string, permissions text and timestamps.
- `settings`: owner, theme, notification setting and low-stock/expiry thresholds.

## Relationships represented in Drizzle

- User has many sessions, accounts, medicines, suppliers, logs, purchases, sales, expiry alerts, roles and settings.
- Medicine has many inventory logs, purchases, sales and expiry alerts.
- Supplier has many purchases.
- Purchase has one medicine and one supplier.

Most foreign-key-like identifiers are declared as scalar columns; relations metadata does not itself enforce database foreign-key constraints. No relation declaration was found for sales, inventory logs, expiry alerts, or user roles.

## Transaction behavior observed

Stock movement and undo update `medicines` and insert `inventory_logs` as separate operations in `app/actions/medicines.ts`; no explicit transaction boundary is present there. Other create/update actions issue single database operations. No migration runner or migration history was found in the inspected project tree.

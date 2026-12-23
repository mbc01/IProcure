# Database Design

## Model approach

Use PostgreSQL with UUID primary keys, UTC timestamps, foreign keys, check constraints, and versioned migrations. Business tables contain `created_at`, `created_by`, and appropriate lifecycle state; mutable entities use optimistic locking. Every organization-scoped table has a non-null `organization_id` and compound indexes beginning with it where access patterns require.

| Domain | Intended records | Ownership / history |
| --- | --- | --- |
| Identity | organisations, users, memberships, roles, permissions | membership scopes an actor to an organisation |
| Catalogue | standard_products, supplier_listings, listing_visibility_grants | standard product is canonical; supplier owns listing |
| Price intelligence | price_observations | append-only observations retain source, currency, unit, observed time |
| Procurement | procurement_requests, approval_decisions, rfqs, quotation_requests, quotations, quotation_lines | buyer organisation owns workflow; submitted versions remain historical |
| Transaction | purchase_orders, goods_receipts, invoices, payments, attachments | corrections/reversals, never silent overwrite |
| Audit | audit_events, event_hashes / checkpoints | append-only event history separate from application logs |

## Product distinction

A **standard product** is a normalized comparison concept (manufacturer, model/specification, unit taxonomy) and is not an offer. A **supplier listing** is the supplier's current offer: price, MOQ, lead time, availability, content, visibility, and supplier ownership. A **price observation** is a time-stamped fact captured from a listing, quote, PO, or invoice; it is never overwritten and supports later analysis.

## Isolation

Application-layer tenant scoping is mandatory. PostgreSQL row-level security is a proposed defense-in-depth control after connection-pool/session-variable design and operational testing; it must not be enabled as a superficial substitute for authorization. Cross-tenant marketplace discovery is permitted only through explicit public or grant-based eligibility views/query policies.

## Implemented migration decision

Flyway is implemented in `services/backend/src/main/resources/db/migration`. `V1__platform_core.sql` creates organisations, internally mapped OIDC users, memberships, and application audit events. `V2__platform_integrity_constraints.sql` adds database check constraints for persisted organisation types/statuses, membership roles/statuses, and audit outcomes. Hibernate uses `validate`, not schema auto-update. A fresh database is migrated automatically when the backend starts.

`V3__supplier_catalogue_marketplace.sql` introduces supplier profiles owned one-to-one by organisations, document metadata, verification-review history, global product identities, supplier-owned listings, explicit listing visibility grants, and append-only price observations. It includes foreign keys, lifecycle checks, uniqueness constraints, and discovery/history indexes. It does not provide permanent document storage or a verification-approval authority until the related founder decisions are approved.

## Verification status

The migration is exercised against a fresh H2 test schema by the backend integration suite. A dedicated local PostgreSQL 16.16 verification database (`iprocure_verify`) and non-superuser application role (`iprocure_verify_role`) were provisioned without changing global authentication. Flyway V1 and V2 have been applied there successfully; table, index, foreign-key, check-constraint, and role-privilege metadata were inspected through that restricted role. The opt-in `PostgreSqlRepositoryIntegrationTest` verifies the organisation, membership, and audit persistence path against this database inside a rolled-back test transaction. Live HTTP workflows with a genuine Keycloak bearer token remain pending; H2/mock-JWT tests are not presented as a substitute.

An authorised PostgreSQL administrator may provision an isolated verification environment without changing `pg_hba.conf`:

```bash
sudo -u postgres createuser --login --no-superuser --no-createrole --no-createdb --pwprompt iprocure_verify_role
sudo -u postgres createdb --owner=iprocure_verify_role iprocure_verify
```

Set the generated password only in the shell/secret manager, then set `DATABASE_URL=jdbc:postgresql://127.0.0.1:5432/iprocure_verify`, `DATABASE_USERNAME=iprocure_verify_role`, and `DATABASE_PASSWORD` before starting the backend. Flyway should create `flyway_schema_history` plus `organisations`, `users`, `memberships`, and `audit_events`. Verify UUID primary keys; foreign keys from memberships to organisations/users and audit events to organisations/users; `uq_organisation_registration`, `uq_membership`, and `subject` uniqueness; plus the membership and audit indexes. Re-starting Flyway must retain a single successful version-1 history entry. Do not reuse a shared or production database.

To run the opt-in PostgreSQL test, export the three database variables from a permission-restricted local environment file, then run:

```bash
cd services/backend
mvn -Diprocure.postgresql.integration=true \
  -Dspring.datasource.url="$DATABASE_URL" \
  -Dspring.datasource.username="$DATABASE_USERNAME" \
  -Dspring.datasource.password="$DATABASE_PASSWORD" test
```

The test transaction rolls its application data back. It is a database/persistence verification, not a replacement for a genuine Keycloak bearer-token acceptance test.

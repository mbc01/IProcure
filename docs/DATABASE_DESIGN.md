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

## Proposed migration decision

Adopt Flyway versioned SQL migrations in `services/backend` when the Spring Boot service is scaffolded. No schema is created in this foundation phase.

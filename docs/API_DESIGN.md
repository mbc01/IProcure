# API Design

## Conventions

Expose REST endpoints under `/api/v1`. Use JSON, plural resource names, ISO-8601 UTC timestamps, UUIDs, explicit pagination, request correlation IDs, and a consistent error envelope (`code`, `message`, `fieldErrors`, `traceId`). Document every endpoint with OpenAPI when implementation starts.

## Authorization and changes

The server derives tenant context from identity/membership. Resource identifiers never grant access. Require idempotency keys for externally retried create/submit actions. Use optimistic concurrency/version fields for mutable resources. State transitions such as submit, approve, reject, select, receive, and void are explicit action endpoints with permission and workflow validation.

## Milestone 1 endpoints

- `POST /api/v1/organisations` creates an organisation and assigns the authenticated caller `ORGANISATION_ADMIN`.
- `GET /api/v1/organisations/{id}` requires a membership-derived organisation-read permission.
- `POST /api/v1/organisations/{id}/memberships` requires the organisation-admin membership permission.

The server maps the authenticated OIDC `sub` to an internal user record; the client never supplies an acting user ID. New records are validated with Bean Validation; legal and display names are required, while a supplied registration number cannot be blank and is normalised before persistence. Conflict, validation, forbidden, and not-found responses use the shared `ApiError` body; pagination is deferred until collection endpoints exist.

Organisation creation atomically creates the organisation, an active `ORGANISATION_ADMIN` membership for the authenticated actor, and an `ORGANISATION_CREATED` audit event. Membership creation atomically creates the membership and a `MEMBERSHIP_CREATED` audit event. There are intentionally no ordinary audit-event write, update, or delete endpoints. Membership activation, suspension, revocation, listing, and role-change endpoints are deferred pending the founder-approved lifecycle and permission matrix.

The browser calls the same-origin `/api/backend/*` proxy rather than passing an access token to client-side JavaScript. The proxy requires the server-managed Auth.js session and forwards the retained bearer token to `/api/v1`; it is not an authorization boundary. Spring Boot continues to validate the token and enforce organisation membership/RBAC.

Local live acceptance exercised this proxy with a genuine Keycloak API access token: organisation creation returned `201`, membership creation returned `201`, and organisation retrieval returned `200`. The token itself was never returned to browser JavaScript or logs.

## Programme 1 implemented API increment

- `POST|GET|PUT /api/v1/organisations/{organisationId}/supplier-profile` registers, reads, or updates the caller organisation's supplier profile; supplier management permission is required for writes.
- `POST /api/v1/organisations/{organisationId}/supplier-profile/review-requests` moves an eligible profile into `UNDER_REVIEW`; it does not approve the supplier.
- `POST /api/v1/organisations/{organisationId}/products` creates a shared product identity and requires catalogue-management permission.
- `POST /api/v1/organisations/{organisationId}/listings` creates a supplier-owned draft listing and its first immutable price observation; supplier-management permission is required.

## Initial resource areas

`/organisations`, `/memberships`, `/suppliers`, `/products`, `/listings`, `/catalogue-imports`, `/procurement-requests`, `/rfqs`, `/quotations`, `/purchase-orders`, `/goods-receipts`, `/invoices`, `/payments`, `/audit-events`. These are conceptual contracts, not implemented endpoints.

## Integration policy

External webhooks require signed payloads, replay protection, idempotent handling, tenant-safe routing, and audit events. Publish no partner API until authentication, quota, support, and version-deprecation policies are approved.

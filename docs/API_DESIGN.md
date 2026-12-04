# API Design

## Conventions

Expose REST endpoints under `/api/v1`. Use JSON, plural resource names, ISO-8601 UTC timestamps, UUIDs, explicit pagination, request correlation IDs, and a consistent error envelope (`code`, `message`, `fieldErrors`, `traceId`). Document every endpoint with OpenAPI when implementation starts.

## Authorization and changes

The server derives tenant context from identity/membership. Resource identifiers never grant access. Require idempotency keys for externally retried create/submit actions. Use optimistic concurrency/version fields for mutable resources. State transitions such as submit, approve, reject, select, receive, and void are explicit action endpoints with permission and workflow validation.

## Initial resource areas

`/organisations`, `/memberships`, `/suppliers`, `/products`, `/listings`, `/catalogue-imports`, `/procurement-requests`, `/rfqs`, `/quotations`, `/purchase-orders`, `/goods-receipts`, `/invoices`, `/payments`, `/audit-events`. These are conceptual contracts, not implemented endpoints.

## Integration policy

External webhooks require signed payloads, replay protection, idempotent handling, tenant-safe routing, and audit events. Publish no partner API until authentication, quota, support, and version-deprecation policies are approved.

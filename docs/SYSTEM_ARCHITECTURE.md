# System Architecture

## Architecture style

The core is a modular Spring Boot monolith. Modules communicate through explicit application interfaces and domain events within one deployable unit; package boundaries must prevent direct cross-module persistence access. This provides transactional consistency and a low operational burden while modules mature. An independently deployable FastAPI AI service is reserved for compute- and model-specific workloads.

## Components and boundaries

| Layer | Responsibility |
| --- | --- |
| Next.js web | Auth.js-managed Keycloak authorization-code session; server-side API proxy; no trust boundary for authorization |
| Spring Boot API | Authentication integration, RBAC, tenant enforcement, workflow orchestration, REST API |
| PostgreSQL | Transactional records, constraints, tenant references, append-only audit events |
| Object storage abstraction | Documents and catalog uploads; metadata and authorization remain in core API |
| Integration gateway | Outbound/inbound adapters, credential isolation, retries, idempotency, observability |
| Future AI engine | Versioned, explainable recommendations; no direct write access to core tables |

## Tenancy and marketplace

Every organization-owned row carries an immutable `organization_id`; repository/service access is scoped from the authenticated principal, never a client-supplied tenant header. Suppliers are organisations with supplier capability. Supplier listings link a supplier-owned offering to a shared standard product. Listing visibility is public to authorised marketplace buyers or granted to specific buyer organisations. Restricted listing grants are evaluated server-side.

## Security boundaries

Browser-to-API traffic is authenticated and authorized at the API. The API is the sole writer of database records and object-storage authorization point. Integrations and AI use narrowly scoped credentials, request signatures where appropriate, timeouts, and explicit contracts. Audit export and backup systems are separate trust domains.

Keycloak is the identity provider. The web application uses Authorization Code with S256 PKCE, state, and nonce through Auth.js. Its encrypted HttpOnly session cookie is server-managed; provider tokens are never browser-session values. A same-origin Next.js route attaches the retained access token to API calls. Spring Boot independently validates the access token and resolves `sub` to IProcure membership and permission data, so neither the frontend session nor Keycloak roles can grant tenant authority.

## Implemented Milestone 1 boundary

The platform module currently exposes only organisation creation/retrieval and membership creation. `OrganisationService` atomically creates the organisation, creator membership, and audit event. `MembershipService` atomically creates an organisation-scoped membership and its audit event after controller-level permission enforcement. `PermissionService` reads only active memberships for the requested organisation; it does not trust a request-supplied tenant or actor. Database constraints and foreign keys reinforce integrity, while Flyway remains the sole schema writer. The API deliberately has no audit history mutation endpoint.

## Scale path

Use PostgreSQL indexes, asynchronous jobs, outbox-backed integration publishing, object storage, and read-optimized reporting only when measured need arises. Extract a service only when a stable boundary, operational ownership, and data contract justify it.

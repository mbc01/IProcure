# IProcure

**Transparency by Design.** IProcure is a multi-tenant SaaS platform for procurement intelligence, supplier discovery, financial monitoring, and auditable procurement workflows. The initial market is Zambia, with future regional expansion planned.

## Objectives

- Make supplier discovery and quotation comparison reliable and traceable.
- Support governed procurement from request through payment evidence.
- Preserve a verifiable history of decisions and financial records.
- Provide AI-assisted insights while keeping approval decisions with people.

## Stack

| Area | Technology |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS |
| Core API | Java, Spring Boot, Spring Security, Spring Data JPA, REST |
| Data | PostgreSQL |
| Future AI | Python, FastAPI, scikit-learn / PyTorch when justified |
| Delivery | Docker Compose, GitHub Actions |

## Milestone 1 foundation

Milestone 1 implements only the secure platform foundation: organisation creation/retrieval, organisation-scoped memberships, active-membership RBAC, append-only application audit events, Flyway-managed PostgreSQL schema, and Keycloak OIDC JWT resource-server protection. The API derives the actor from the validated JWT `sub`; clients cannot supply an acting user or tenant context.

The implementation deliberately excludes supplier management, catalogue/marketplace, requisitions, RFQs, purchase orders, approvals, financial workflows, and AI features. Outstanding product and operational choices are recorded in [Founder Decisions](docs/FOUNDER_DECISIONS.md).

## Repository layout

```text
apps/web/                 Next.js application (to be initialized in its implementation milestone)
services/backend/         Spring Boot modular-monolith platform foundation
services/ai-engine/       Independently deployable future FastAPI service
infrastructure/database/  Database bootstrap and future migrations
docs/                     Product, architecture, security, API and delivery specifications
```

## Prerequisites

Docker Desktop/Engine with Compose, Git, Java 21 (recommended LTS), Node.js 22 LTS with npm, and Python 3.12 are required as their respective services are implemented.

## Local setup

1. Copy `.env.example` to `.env` and replace local placeholder values.
2. Provision a dedicated local PostgreSQL role and database using the safe procedure in [Database Design](docs/DATABASE_DESIGN.md); Docker is optional and is not required for verification.
3. Set `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` for the dedicated local database. Run backend tests with `cd services/backend && mvn test`.
4. Install and import the development Keycloak realm using [Keycloak Integration](docs/KEYCLOAK_INTEGRATION.md). Copy `apps/web/.env.example` to `apps/web/.env.local` and set its server-side Auth.js values.
5. Start the API with `cd services/backend && mvn spring-boot:run`, then the locked web app with `cd apps/web && npm ci && npm run dev`.

For production, activate the `prod` Spring profile and set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `OIDC_ISSUER_URI`, and `OIDC_AUDIENCE`. Startup intentionally fails if any of those production values is absent.

Milestone 1 includes a Spring Boot platform core and a deliberately data-free Next.js shell. Run `mvn package` before a release candidate. The standard backend suite includes unit, MVC, H2/Flyway, RBAC, audit, and transaction-rollback tests. The opt-in PostgreSQL persistence check is documented in [Database Design](docs/DATABASE_DESIGN.md). Never place its credentials in the repository.

## Documentation

Read [Product Foundation](docs/PRODUCT_FOUNDATION.md), [System Architecture](docs/SYSTEM_ARCHITECTURE.md), [SRS](docs/SRS.md), [Database Design](docs/DATABASE_DESIGN.md), [Security Architecture](docs/SECURITY_ARCHITECTURE.md), [Keycloak Integration](docs/KEYCLOAK_INTEGRATION.md), [API Design](docs/API_DESIGN.md), [Marketplace Specification](docs/MARKETPLACE_SPECIFICATION.md), and the [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) before implementing a module.

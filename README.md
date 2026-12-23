# IProcure

**Transparency by Design | AI-assisted procurement intelligence**

IProcure is an in-development, multi-tenant SaaS platform designed to help organisations make better procurement decisions through supplier discovery, governed purchasing, financial visibility and artificial intelligence. Its initial focus is Zambia, with regional expansion subject to the necessary operational and regulatory approvals.

> **Project status:** The platform foundation, authentication and supplier marketplace are being developed. The complete procurement-to-payment workflow and AI engine are planned; this repository is not a production-ready AI procurement service.

## The problem

Procurement teams often have to compare supplier offers that arrive in different formats, reconcile inconsistent product names and prices, and trace decisions across disconnected records. This makes it harder to choose suitable suppliers, monitor expenditure and demonstrate how purchasing decisions were made.

IProcure aims to bring these activities into a single, auditable platform. It is intended for private companies, NGOs, construction firms, mining-related businesses and other organisations with procurement responsibilities.

## What IProcure is designed to do

| Capability | Purpose |
| --- | --- |
| Supplier marketplace | Discover eligible suppliers, manage supplier profiles, publish listings, and maintain a central product catalogue. |
| Catalogue imports | Accept CSV/XLSX product catalogues with validation, previews, duplicate handling and explicit confirmation. |
| Procurement workflows | Manage purchase requests, approvals, requests for quotations (RFQs), quotation comparison, supplier selection and purchase orders. |
| Financial evidence | Link goods receipts, invoices and payment evidence to purchases; monitor spending and produce reports. |
| AI procurement intelligence | Help teams classify and match products, compare comparable offers, identify unusual patterns and prepare evidence-based insights. |
| Governance and audit | Enforce organisation-specific access, record decisions, preserve historical data and keep people accountable for approvals. |

The intended procurement lifecycle is:

```text
Supplier discovery and catalogue
           ↓
Purchase request and approval
           ↓
RFQ and quotation comparison
           ↓
Supplier selection and approval
           ↓
Purchase order
           ↓
Goods receipt → Invoice → Payment evidence
           ↓
Spend monitoring, AI-assisted insights and audit reporting
```

## Artificial intelligence: the planned intelligence layer

AI is a core part of the product vision, not a replacement for procurement officers. The proposed AI engine will use procurement and catalogue data to support:

- **Product classification and matching:** associate differently named supplier items with standard catalogue products, while preserving original data and allowing human correction.
- **Price intelligence:** compare like-for-like offers, taking into account currency, units, tax, quantity, lead time and observation timestamps.
- **Anomaly detection:** flag unusual pricing, expenditure or transaction patterns for investigation, rather than automatically declaring fraud.
- **Reconciliation assistance:** help reviewers identify discrepancies between purchase orders, receipts, invoices and payment evidence.
- **Reporting assistance:** draft procurement and expenditure insights with supporting evidence for human review.

The roadmap reserves an independently deployable Python/FastAPI service for model-specific workloads. Scikit-learn or PyTorch may be selected where validated requirements justify them. The AI layer will provide explainable, versioned recommendations with provenance and confidence where applicable. It will not directly modify core procurement records, approve purchases, make payments or make final fraud determinations.

## Current development status

The source currently contains:

- Next.js web application with Auth.js-managed Keycloak sign-in and server-side API proxy.
- Spring Boot organisation, membership, role-based access and audit-event foundations.
- Supplier profile, review workflow and document-management endpoints.
- Standard product catalogue, supplier listings, visibility grants, marketplace discovery and price-observation history.
- CSV/XLSX catalogue import preview and confirmation flows.
- PostgreSQL/Flyway schema migrations and backend and frontend test suites.

These are development implementations, not a claim of completed production acceptance or legal compliance. Requisitions, RFQs, quote comparison, approvals, purchase orders, financial evidence, AI models and approved external integrations remain part of the roadmap. Production identity, governance, retention and supplier-verification policies require further decisions.

| Milestone | Scope |
| --- | --- |
| 0 | Repository foundation, specifications and CI baseline |
| 1 | Platform core, authentication, organisation membership and audit |
| 2 | Supplier marketplace, catalogue, listings and imports (in development) |
| 3 | Governed procurement: requisitions, approvals, RFQs, quotations and POs (planned) |
| 4 | Financial evidence, spending views and reporting (planned) |
| 5 | AI intelligence, approved integrations and model governance (planned) |

See [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) and [Founder Decisions](docs/FOUNDER_DECISIONS.md) for the full milestone and decision boundaries.

## Technology stack

| Layer | Technology |
| --- | --- |
| Web | Next.js, React, TypeScript, Tailwind CSS |
| API | Java 21, Spring Boot, Spring Security, Spring Data JPA, REST |
| Authentication | Keycloak (OIDC), Auth.js, JWT validation |
| Data | PostgreSQL, Flyway |
| Documents | Object storage abstraction, S3-compatible implementation |
| Planned AI | Python, FastAPI; scikit-learn/PyTorch where justified |
| Delivery | Docker Compose, GitHub Actions |

## Architecture and security

IProcure uses a modular Spring Boot monolith for its transactional core, with an independent AI service reserved for future model and compute workloads. PostgreSQL stores the application records. The web interface uses a server-managed session and communicates with the API through a same-origin proxy.

The server independently validates access tokens and applies organisation-scoped permissions. Supplier listing visibility is evaluated server-side. Procurement and financial record history is intended to remain traceable, with explicit corrections and audit events rather than silent overwrites. Future AI integrations are designed to be advisory and isolated from direct writes to the core database.

More details are available in the [System Architecture](docs/SYSTEM_ARCHITECTURE.md) and [Security Architecture](docs/SECURITY_ARCHITECTURE.md).

## Repository layout

```text
apps/web/                 Next.js web application
services/backend/         Spring Boot modular-monolith API
services/ai-engine/       Reserved for the future Python/FastAPI AI service
deploy/keycloak/          Development identity-provider configuration
infrastructure/           Database, deployment and Docker guidance
docs/                     Product specifications, architecture and roadmap
.github/workflows/         Initial CI configuration
```

## Local development

### Prerequisites

Git, Java 21, Maven, Node.js 22.12+ with npm, PostgreSQL, and a local Keycloak instance. Docker Engine/Desktop with Compose can be used for PostgreSQL. Python 3.12 is planned for the future AI service.

1. Copy `.env.example` to `.env` and replace development placeholders with your own local configuration.
2. Provision a dedicated local PostgreSQL role and database using the procedure in [Database Design](docs/DATABASE_DESIGN.md).
3. Set `DATABASE_URL`, `DATABASE_USERNAME` and `DATABASE_PASSWORD`. Import and configure the development realm using [Keycloak Integration](docs/KEYCLOAK_INTEGRATION.md).
4. Copy `apps/web/.env.example` to `apps/web/.env.local` and configure the server-side Auth.js settings as documented.
5. In separate terminals, start the backend and web application:

```bash
# Backend
cd services/backend
mvn spring-boot:run

# Web
cd apps/web
npm ci
npm run dev
```

Keep real credentials and tenant data outside Git.

### Tests and validation

```bash
# Backend test suite
cd services/backend
mvn test

# Web checks
cd apps/web
npm run lint
npm run typecheck
npm test
npm run build
```

Run `mvn package` for a backend release candidate. The opt-in PostgreSQL persistence check is documented in [Database Design](docs/DATABASE_DESIGN.md). The current GitHub Actions workflow checks dotenv-file hygiene and Docker Compose configuration; it is not a full application release gate.

For production, the `prod` Spring profile requires database connection variables, `OIDC_ISSUER_URI`, and `OIDC_AUDIENCE`. Production deployment and identity-provider policies must be approved before release.

## Documentation

- [Product Foundation](docs/PRODUCT_FOUNDATION.md)
- [Software Requirements Specification](docs/SRS.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Security Architecture](docs/SECURITY_ARCHITECTURE.md)
- [Keycloak Integration](docs/KEYCLOAK_INTEGRATION.md)
- [API Design](docs/API_DESIGN.md)
- [Marketplace Specification](docs/MARKETPLACE_SPECIFICATION.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Founder Decisions](docs/FOUNDER_DECISIONS.md)

**Portfolio:** [Samson Mumba](https://samsonmumba.dev/)

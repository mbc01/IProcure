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

## Repository layout

```text
apps/web/                 Next.js application (to be initialized in its implementation milestone)
services/backend/         Spring Boot modular monolith (to be initialized in its implementation milestone)
services/ai-engine/       Independently deployable future FastAPI service
infrastructure/database/  Database bootstrap and future migrations
docs/                     Product, architecture, security, API and delivery specifications
```

## Prerequisites

Docker Desktop/Engine with Compose, Git, Java 21 (recommended LTS), Node.js 22 LTS with npm, and Python 3.12 are required as their respective services are implemented.

## Local setup

1. Copy `.env.example` to `.env` and replace local placeholder values.
2. Start only the prepared PostgreSQL dependency with `docker compose up -d postgres`.
3. Follow each service's README when its implementation milestone adds build files and commands.

No frontend, backend, or AI application scaffold is intentionally included in this foundation commit. This prevents placeholder business behavior from becoming production architecture.

## Documentation

Read [Product Foundation](docs/PRODUCT_FOUNDATION.md), [System Architecture](docs/SYSTEM_ARCHITECTURE.md), [SRS](docs/SRS.md), [Database Design](docs/DATABASE_DESIGN.md), [Security Architecture](docs/SECURITY_ARCHITECTURE.md), [API Design](docs/API_DESIGN.md), [Marketplace Specification](docs/MARKETPLACE_SPECIFICATION.md), and the [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) before implementing a module.

# IProcure engineering rules

1. Read the relevant files in `docs/` before changing a module.
2. Preserve approved product rules. Propose, document, and obtain approval for changes to them.
3. Keep the core system a modular monolith; do not introduce microservices without an approved boundary and operational rationale.
4. Never commit credentials, production data, or supplier/customer data. Use environment variables and secret management.
5. Enforce server-side validation, authorization, tenant scoping, structured errors, and secure defaults.
6. Write unit tests for business logic and integration tests for persistence, authorization, and API behavior.
7. Preserve history: never silently overwrite financial or procurement records; use explicit corrections and audit events.
8. Minimize dependencies and keep code readable, typed, and maintainable.
9. Document significant architecture decisions in the relevant document (or an ADR when ADRs are introduced).
10. Do not claim an integration, security property, or compliance outcome is complete without verification.

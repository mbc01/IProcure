# Software Requirements Specification (initial)

## Functional requirements

- Organisations administer users, roles, approvals, and supplier relationships within their tenant.
- Suppliers manage business profiles, manual product listings, and CSV/XLSX catalogue imports.
- Authorised buyers discover eligible listings, request quotations, create RFQs, compare responses, and submit selections for approval.
- The system generates a purchase order only after required approval, then links receipt, invoice, and payment evidence.
- The system records auditable actor, time, action, subject, tenant, and integrity metadata for security-relevant and business-critical events.

## Non-functional requirements

The platform must enforce tenant isolation and least privilege, produce understandable validation errors, preserve historical records, expose versioned REST APIs, support accessible responsive web interfaces, and be observable through structured logs/metrics without personal or financial secrets. Availability, RPO/RTO, latency targets, retention, compliance, and localization requirements remain to be approved.

## Constraints

Use the approved stack. AI output is advisory and must include provenance/confidence where applicable. No supplier or financial fixtures are included in production-facing code.

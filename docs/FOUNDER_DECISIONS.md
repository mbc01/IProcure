# Founder decisions required

This is the deliberately separate record of decisions that are outside Milestone 1 implementation. The platform does not infer these requirements.

## Identity and production operation

- Select the production Keycloak deployment, issuer URL, realm administration model, backup/recovery process, and administrator MFA policy.
- Approve production token/session lifetimes, refresh-token rotation/revocation rules, and account-offboarding process.
- Approve the production API audience and client registration process; do not reuse local development clients or credentials.

## Organisation governance

- Approve the final role-to-permission matrix beyond the Milestone 1 organisation-admin and auditor permissions.
- Define platform-administrator appointment, separation of duties, review, suspension, and break-glass procedures. Platform roles remain deliberately unassignable through organisation membership APIs.
- Define the invitation, activation, suspension, and revocation workflow for memberships before any management endpoint is added.

## Audit and data governance

- Select a checkpoint-signing and independently protected immutable/WORM retention service for audit exports.
- Approve audit, user, and procurement data-retention periods; legal hold, correction, deletion, and recovery procedures.
- Decide whether and how PostgreSQL row-level security will be introduced as defence in depth after connection-pool design and operational testing.

## Supplier marketplace governance

- Approve who may make supplier-verification decisions, the required evidence, reviewer independence/separation of duties, suspension/reinstatement authority, and any supplier-verification service-level target. The implementation allows a supplier to submit a profile for review, but does not invent a cross-tenant approver power.
- Approve catalogue moderation, duplicate-resolution ownership, listing-publication thresholds, restricted-listing grant workflow, and whether unverified suppliers may publish listings.
- Approve accepted supplier document types, retention, storage provider, malware-scanning/quarantine process, and maximum file-size policy before enabling permanent upload.
- Approve currencies, tax/transport comparison policy, units/taxonomy governance, and product-identity matching rules for marketplace comparison.

## Later-programme product contracts

Requisition, RFQ, approval, purchase-order, finance, and AI requirements are intentionally outside Programme 1. Their API and data contracts require explicit approval before development.

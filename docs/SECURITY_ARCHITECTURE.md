# Security Architecture

## Principles

Authenticate strongly, authorize every action server-side, scope all data to a tenant, minimise privileges, validate all inputs, retain evidence, and log safely. MFA, SSO, password policy, data retention, and regulatory controls require founder/security-owner approval before production launch.

## Controls

- Use a standards-based OIDC/OAuth 2.1 identity integration; Spring Security validates issuer, audience, expiry, and claims. Do not build password storage unless explicitly approved.
- Map roles to permissions and enforce separation of duties for request, approval, selection, receiving, and payment steps.
- Derive organisation scope from membership/session claims; do not trust IDs in URLs or payloads.
- Store all credentials outside source control. Rotate scoped integration credentials and avoid logging tokens or sensitive payloads.
- Scan, size-limit, type-validate, malware-scan, and quarantine uploads before release; authorize download per object and tenant.
- Apply API rate limits, pagination bounds, payload limits, CORS allowlists, secure headers, CSRF protection appropriate to session method, and dependency patching.

## Tamper-evident audit history

Audit events are append-only application records containing canonical payload hash, previous-event hash within a sequence, actor/context, and timestamp. Periodically sign and export checkpoints to independently protected immutable/WORM-capable storage; protect backups with separate credentials and test restoration. Database administrators can still alter a live database, so verification detects inconsistencies rather than falsely claiming absolute immutability.

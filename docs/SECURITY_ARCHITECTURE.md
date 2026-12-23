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

## Milestone 1 implementation

The API is an OIDC JWT resource server. With an issuer configured, Spring Security's resource-server decoder validates JWS signatures through the issuer's key set and validates issuer, expiry, and not-before claims. The production profile additionally enforces the configured API audience. It derives the actor only from OIDC `sub`, resolves active membership server-side, and checks the path organisation against that membership. Organisation administrators cannot assign `PLATFORM_ADMIN` through the membership API. Audit events are created in the same transaction as organisation and membership changes and have no normal API update/delete operation. Application-level append-only storage is not claimed to be cryptographically immutable; signed checkpoint exports, WORM storage, and independently protected backup verification remain required.

## OIDC production configuration

The backend remains provider-neutral. In the `prod` Spring profile, startup requires `OIDC_ISSUER_URI` and `OIDC_AUDIENCE`; it also requires database connection variables. A Nimbus JWT decoder discovers keys from the configured issuer, and combines Spring Security's issuer/expiry/not-before validation with an explicit validator for the standard `aud` claim. Missing, incorrect, or absent audience values are rejected. The authenticated OIDC `sub` is the only actor identifier used by the application. Health is the sole public endpoint; all business endpoints require a bearer token.

Keycloak is IProcure's selected initial provider. The local development realm and public web client are versioned in [Keycloak Integration](KEYCLOAK_INTEGRATION.md). Keycloak authentication does not replace IProcure membership or RBAC checks. Production issuer, client registration, administration, and credential management remain founder/operations decisions.

For Keycloak access tokens, configure an audience mapper so the API client identifier is emitted in the standard `aud` claim. Other providers must likewise issue the approved API audience in `aud`; provider-specific role/group claims must not replace this validation.

The Next.js integration uses Auth.js with Authorization Code, PKCE S256, state, and nonce checks. It permits only same-origin post-login redirects, uses an HttpOnly `SameSite=Lax` encrypted session cookie (Secure in production), and does not expose access, refresh, or ID tokens to browser storage. A server-side proxy uses the retained token for API calls. Logout clears the application session and then uses Keycloak's configured OIDC logout endpoint. Callback, issuer/JWKS, audience, and logout behavior still require live Keycloak verification.

For local acceptance only, protected development-only routes can inspect allowlisted access-token claims and exercise a fixed organisation/membership workflow through the server-side proxy. They return 404 in production, require the encrypted Auth.js session, have no user-controlled upstream URL, and never return tokens, cookies, subject values, or upstream response bodies. They are verification aids, not product APIs.

### Local live acceptance evidence

Against the local Keycloak realm and PostgreSQL verification database, a genuine access token was inspected server-side and confirmed to contain the configured issuer, a subject, expiry, and `iprocure-api` audience. The same retained access token successfully created and read an organisation and created a membership through the live Spring API. The resulting database records contained two memberships, the expected organisation/membership audit events, and a consistent owner/audit actor reference. A missing bearer token, a Keycloak-signed ID token with the web-client audience instead of `iprocure-api`, and an invalid-signature JWT were each rejected with HTTP 401.

This does not yet prove live rejection of an otherwise-valid token with a wrong issuer or an expired token: issuing those credentials requires controlled identity-provider test fixtures. Those checks remain final acceptance work, alongside final production identity-provider operations and governance decisions.

## MFA and account policy

MFA is recommended—and must be enforced by the selected provider—for platform administrators, organisation administrators, approvers, finance officers, auditors, and any account managing security or integration settings. Require stronger assurance for supplier selection approvals, financial evidence review, role changes, and recovery actions. Define short access-token lifetimes, refresh-token rotation/revocation, idle and absolute session limits, verified recovery with support audit trails, and immediate account disablement on offboarding. A membership revocation already prevents organisation access on the next backend authorization check; IdP session/token revocation remains a provider configuration responsibility. MFA is not yet configured or tested.

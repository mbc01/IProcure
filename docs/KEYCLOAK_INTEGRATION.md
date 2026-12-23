# Keycloak identity integration

## Status and boundaries

Keycloak is IProcure's selected initial identity provider. It authenticates users only. The Spring Boot API validates Keycloak-issued access tokens and maps the validated `sub` claim to IProcure's internal user. IProcure remains authoritative for active organisation membership, tenant isolation, roles, permissions, and audit records; Keycloak realm/client roles must not replace those checks.

The committed realm import contains no administrator credentials, user accounts, client secrets, or production settings. It has not been imported into or verified against a running Keycloak instance.

## Local development installation

Docker is unavailable in this environment. Use only the official [Keycloak downloads page](https://www.keycloak.org/downloads) and pin the standalone Quarkus distribution to **26.8.2**. Download its ZIP or TAR.GZ and matching published checksum from that page; verify the checksum before extraction. Do not use an unpinned `latest` archive or third-party distribution.

With Java 21 installed, create a private local directory outside this repository, extract the verified archive there, and copy the repository files as follows:

```bash
mkdir -p data/import conf
cp /path/to/IProcure/deploy/keycloak/iprocure-realm.json data/import/
cp /path/to/IProcure/deploy/keycloak/keycloak-dev.conf conf/iprocure-dev.conf

read -r -p 'Keycloak initial admin username: ' KC_BOOTSTRAP_ADMIN_USERNAME
read -r -s -p 'Keycloak initial admin password: ' KC_BOOTSTRAP_ADMIN_PASSWORD; echo
export KC_BOOTSTRAP_ADMIN_USERNAME KC_BOOTSTRAP_ADMIN_PASSWORD

bin/kc.sh --config-file=conf/iprocure-dev.conf start-dev --import-realm
```

This starts Keycloak on `http://localhost:8180` and imports the realm once. The `start-dev` command and `dev-file` database are strictly local-development facilities: do not use either in production. Keycloak's dev-file data is separate from IProcure's PostgreSQL database. Production Keycloak needs its own managed PostgreSQL database, TLS, backups, hostname configuration, secret manager, health monitoring, and a production `start` configuration.

Use a unique administrator password generated and stored in an approved secret manager; never place it in the realm JSON, `.env.example`, source, or frontend variables. Create ordinary development users in the Keycloak administration console only after import.

## Realm and client configuration

`deploy/keycloak/iprocure-realm.json` defines:

- Realm: `iprocure`.
- Public web client: `iprocure-web`, using OpenID Connect Authorization Code flow only.
- API audience resource: `iprocure-api`.
- Redirect URI: `http://localhost:3000/api/auth/callback/keycloak`.
- Web origin: `http://localhost:3000`.
- PKCE enforcement using S256; implicit flow, direct grants, service accounts, registration, and password reset are disabled.
- The web client is public and intentionally has no client secret. The empty server-side Auth.js compatibility field is not a credential and must never be replaced with a browser-exposed secret.
- An OIDC audience mapper that emits `iprocure-api` only into access tokens.
- A local post-logout redirect allowlist for `http://localhost:3000/*`.

For any additional deployment origin, explicitly add only that origin and callback URL to the client; do not use wildcard redirect URIs or web origins. Configure MFA, token/session limits, recovery policies, and administrator protections in Keycloak before production use.

## Application configuration

Copy `apps/web/.env.example` to `apps/web/.env.local` for local web development, then set these server-side values. Never use `NEXT_PUBLIC_*` variables for them:

```bash
AUTH_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
AUTH_SECRET=<a high-entropy value generated and stored outside source control>
NEXTAUTH_SECRET=<the same AUTH_SECRET value for next-auth v4>
KEYCLOAK_CLIENT_ID=iprocure-web
OIDC_ISSUER_URI=http://localhost:8180/realms/iprocure
API_BASE_URL=http://localhost:8080/api/v1
OIDC_AUDIENCE=iprocure-api
```

The browser redirects to Auth.js, which sends it to Keycloak with Authorization Code + PKCE, state, and nonce checks. Auth.js validates the callback and establishes an encrypted JWT session cookie. The session cookie is HttpOnly, `SameSite=Lax`, and `Secure` in production. Provider access and ID tokens stay inside that encrypted cookie and are not copied to the browser session, localStorage, or sessionStorage. The `/api/backend/*` route reads the server-side token and forwards it as a bearer token to Spring Boot. It returns 401 without an authenticated session.

Sign-out clears the IProcure session through Auth.js and then redirects the browser to Keycloak's configured OIDC logout endpoint with an allowlisted post-logout URI. No provider token is put in browser JavaScript to implement logout.

## Required live verification

After importing the realm, verify the discovery document, generated issuer URL, code/PKCE callback, state and nonce rejection, logout, the `aud: iprocure-api` access-token claim, signature validation through the live JWKS, expiry/not-before rejection, membership denial, cross-organisation denial, and browser cookie attributes. These are not verified until a running Keycloak instance issues the test tokens.

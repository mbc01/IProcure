export const keycloakSecurityChecks = ["pkce", "state", "nonce"] as const;

export function safeRedirectUrl(url: string, baseUrl: string): string {
  const base = new URL(baseUrl);
  const destination = new URL(url, base);

  return destination.origin === base.origin ? destination.toString() : base.toString();
}

export function safeReturnPath(candidate: string | undefined, fallback = "/"): string {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  return candidate;
}

export function keycloakLogoutUrl(issuer: string, clientId: string, applicationUrl: string): string {
  const issuerUrl = new URL(issuer);
  const application = new URL(applicationUrl);
  const logoutUrl = new URL(`${issuerUrl.toString().replace(/\/$/, "")}/protocol/openid-connect/logout`);

  logoutUrl.searchParams.set("client_id", clientId);
  logoutUrl.searchParams.set("post_logout_redirect_uri", application.toString());
  return logoutUrl.toString();
}

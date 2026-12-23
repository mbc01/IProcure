import { NextRequest, NextResponse } from "next/server";
import { keycloakLogoutUrl } from "../../../../lib/auth-policy";

export function GET(request: NextRequest) {
  const issuer = process.env.OIDC_ISSUER_URI;
  const applicationUrl = process.env.AUTH_URL ?? request.nextUrl.origin;
  if (!issuer) return NextResponse.redirect(new URL("/", applicationUrl));

  return NextResponse.redirect(keycloakLogoutUrl(
    issuer,
    process.env.KEYCLOAK_CLIENT_ID ?? "iprocure-web",
    applicationUrl,
  ));
}

import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import KeycloakProvider from "next-auth/providers/keycloak";
import { keycloakSecurityChecks, safeRedirectUrl } from "./auth-policy";

type IProcureToken = JWT & { accessToken?: string; idToken?: string };

const isProduction = process.env.NODE_ENV === "production";

export const authOptions: NextAuthOptions = {
  providers: [KeycloakProvider({
    clientId: process.env.KEYCLOAK_CLIENT_ID ?? "iprocure-web",
    // Auth.js v4 types require this field. Keycloak's configured public client has no secret.
    clientSecret: "",
    issuer: process.env.OIDC_ISSUER_URI,
    authorization: { params: { scope: "openid profile email" } },
    checks: [...keycloakSecurityChecks],
  })],
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  useSecureCookies: isProduction,
  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) (token as IProcureToken).accessToken = account.access_token;
      if (account?.id_token) (token as IProcureToken).idToken = account.id_token;
      return token;
    },
    async session({ session }) {
      // Provider tokens stay in the encrypted, HttpOnly session cookie.
      return session;
    },
    async redirect({ url, baseUrl }) {
      return safeRedirectUrl(url, baseUrl);
    },
  },
  cookies: {
    sessionToken: {
      name: isProduction ? "__Secure-iprocure.session-token" : "iprocure.session-token",
      options: { httpOnly: true, sameSite: "lax", path: "/", secure: isProduction },
    },
  },
};

import { describe, expect, it } from "vitest";
import { keycloakLogoutUrl, keycloakSecurityChecks, safeRedirectUrl, safeReturnPath } from "./auth-policy";

describe("authentication policy", () => {
  it("requires PKCE, state, and nonce checks", () => {
    expect(keycloakSecurityChecks).toEqual(["pkce", "state", "nonce"]);
  });

  it("rejects an off-origin callback redirect", () => {
    expect(safeRedirectUrl("https://attacker.example/callback", "http://localhost:3000"))
      .toBe("http://localhost:3000/");
  });

  it("accepts only local return paths", () => {
    expect(safeReturnPath("/settings")).toBe("/settings");
    expect(safeReturnPath("https://attacker.example", "/settings")).toBe("/settings");
    expect(safeReturnPath("//attacker.example", "/settings")).toBe("/settings");
  });

  it("builds a Keycloak logout redirect from the configured issuer and app URL", () => {
    const url = new URL(keycloakLogoutUrl(
      "http://localhost:8180/realms/iprocure", "iprocure-web", "http://localhost:3000/"));
    expect(url.origin).toBe("http://localhost:8180");
    expect(url.pathname).toBe("/realms/iprocure/protocol/openid-connect/logout");
    expect(url.searchParams.get("client_id")).toBe("iprocure-web");
    expect(url.searchParams.get("post_logout_redirect_uri")).toBe("http://localhost:3000/");
  });
});

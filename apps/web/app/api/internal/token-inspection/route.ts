import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

type AccessTokenClaims = {
  iss?: unknown;
  sub?: unknown;
  exp?: unknown;
  nbf?: unknown;
  aud?: unknown;
};

function inspectAccessToken(accessToken: string) {
  const payload = accessToken.split(".")[1];
  if (!payload) throw new Error("Malformed access token");
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AccessTokenClaims;

  return {
    iss: typeof claims.iss === "string" ? claims.iss : null,
    subjectPresent: typeof claims.sub === "string" && claims.sub.length > 0,
    exp: typeof claims.exp === "number" ? claims.exp : null,
    nbf: typeof claims.nbf === "number" ? claims.nbf : null,
    aud: Array.isArray(claims.aud) ? claims.aud.filter((value): value is string => typeof value === "string") : [],
  };
}

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return new NextResponse(null, { status: 404 });

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    cookieName: "iprocure.session-token",
  }) as { accessToken?: string } | null;
  if (!token?.accessToken) return new NextResponse(null, { status: 401 });

  try {
    return NextResponse.json(inspectAccessToken(token.accessToken), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new NextResponse(null, { status: 500 });
  }
}

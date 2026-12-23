import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

type SessionToken = { accessToken?: string; idToken?: string };

const noStore = { "Cache-Control": "no-store" };

async function backendRequest(baseUrl: string, path: string, bearer: string, init?: RequestInit) {
  return fetch(new URL(path, `${baseUrl.replace(/\/$/, "")}/`), {
    ...init,
    headers: { Accept: "application/json", Authorization: `Bearer ${bearer}`, ...(init?.headers ?? {}) },
    cache: "no-store",
  });
}

/**
 * Development-only, authenticated live acceptance probe. It never returns a
 * token, identity claims, request bodies, or upstream response bodies.
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return new NextResponse(null, { status: 404 });

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    cookieName: "iprocure.session-token",
  }) as SessionToken | null;
  if (!token?.accessToken) return new NextResponse(null, { status: 401, headers: noStore });

  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return NextResponse.json({ error: "Backend API is not configured." }, { status: 503, headers: noStore });

  const suffix = crypto.randomUUID();
  const created = await backendRequest(baseUrl, "organisations", token.accessToken, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Correlation-Id": `live-acceptance-${suffix}` },
    body: JSON.stringify({
      legalName: `IProcure live acceptance ${suffix}`,
      displayName: "Live acceptance",
      organisationType: "OTHER",
    }),
  });
  const organisation = await created.json().catch(() => null) as { id?: unknown } | null;
  if (created.status !== 201 || typeof organisation?.id !== "string") {
    return NextResponse.json({ organisationCreate: created.status }, { status: 502, headers: noStore });
  }

  const membership = await backendRequest(baseUrl, `organisations/${organisation.id}/memberships`, token.accessToken, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Correlation-Id": `live-acceptance-${suffix}` },
    body: JSON.stringify({ userSubject: `live-member-${suffix}`, role: "REQUESTER" }),
  });
  const read = await backendRequest(baseUrl, `organisations/${organisation.id}`, token.accessToken);

  // An ID token is deliberately used only as a negative test credential. It is
  // Keycloak-signed but its audience is the web client, not iprocure-api.
  const signedWrongAudience = token.idToken
    ? await backendRequest(baseUrl, `organisations/${organisation.id}`, token.idToken)
    : null;
  const invalidSignature = await backendRequest(
    baseUrl,
    `organisations/${organisation.id}`,
    "eyJhbGciOiJSUzI1NiJ9.eyJpc3MiOiJodHRwOi8vaW52YWxpZC5leGFtcGxlIn0.invalid-signature",
  );

  return NextResponse.json({
    organisationCreate: created.status,
    membershipCreate: membership.status,
    organisationRead: read.status,
    signedWrongAudience: signedWrongAudience?.status ?? null,
    invalidSignature: invalidSignature.status,
  }, { headers: noStore });
}

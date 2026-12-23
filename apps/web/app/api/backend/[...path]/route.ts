import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: RouteContext) {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    cookieName: process.env.NODE_ENV === "production" ? "__Secure-iprocure.session-token" : "iprocure.session-token",
  });
  if (!token?.accessToken) return Response.json({ message: "Authentication required." }, { status: 401 });

  const backendBaseUrl = process.env.API_BASE_URL;
  if (!backendBaseUrl) return Response.json({ message: "Backend API is not configured." }, { status: 503 });

  const { path } = await context.params;
  const upstreamUrl = new URL(path.map(encodeURIComponent).join("/"), `${backendBaseUrl.replace(/\/$/, "")}/`);
  upstreamUrl.search = request.nextUrl.search;
  const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token.accessToken}` });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
    cache: "no-store",
  });

  const responseHeaders = new Headers();
  const upstreamContentType = upstream.headers.get("content-type");
  if (upstreamContentType) responseHeaders.set("content-type", upstreamContentType);
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;

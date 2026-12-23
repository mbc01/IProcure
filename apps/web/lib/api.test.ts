import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";

describe("api", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns a successful JSON response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "ready" }), { status: 200 })));
    await expect(api<{ status: string }>("/health")).resolves.toEqual({ status: "ready" });
  });

  it("throws a typed error using the API error message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "Access denied" }), { status: 403 })));
    await expect(api("/organisations")).rejects.toMatchObject({ status: 403, message: "Access denied" });
  });
});

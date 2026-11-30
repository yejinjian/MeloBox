import { API_PATHS } from "@cocoTrack/shared";
import { HttpError } from "fetch-extras";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApiClient } from "@/lib/http";
import { createSessionStore } from "@/lib/session";

const BASE = "http://127.0.0.1:3000";
const USER_ID = "11111111-1111-4111-8111-111111111111";
const FAMILY_ID = "22222222-2222-4222-8222-222222222222";
const MEMBER_ID = "33333333-3333-4333-8333-333333333333";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function urlOf(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function sessionDto(overrides: { accessToken?: string; refreshToken?: string } = {}) {
  return {
    accessToken: overrides.accessToken ?? "access-1",
    refreshToken: overrides.refreshToken ?? "refresh-token-16+",
    userId: USER_ID,
    familyId: FAMILY_ID,
    role: "admin" as const,
  };
}

describe("createApiClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves relative paths against the API base URL and parses JSON", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      expect(urlOf(input)).toBe(`${BASE}${API_PATHS.health}`);
      return jsonResponse({ ok: true, service: "api" });
    });
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session: createSessionStore(),
    });

    await expect(client.json(API_PATHS.health)).resolves.toEqual({
      ok: true,
      service: "api",
    });
  });

  it("validates JSON with shared schema via jsonWithSchema", async () => {
    const { healthResponseSchema } = await import("@cocoTrack/shared");
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, service: "api" }));
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session: createSessionStore(),
    });

    await expect(
      client.jsonWithSchema(healthResponseSchema, API_PATHS.health),
    ).resolves.toEqual({ ok: true, service: "api" });
  });

  it("sends Bearer and X-Acting-As from the session store", async () => {
    const session = createSessionStore();
    session.setSession(sessionDto());
    session.setActingAsUserId(MEMBER_ID);
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("Authorization")).toBe("Bearer access-1");
      expect(headers.get("X-Acting-As")).toBe(MEMBER_ID);
      return jsonResponse({ ok: true });
    });
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session,
    });

    await client.json("/family");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("stringifies plain-object JSON bodies", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect(init?.method).toBe("POST");
      expect(init?.body).toBe(JSON.stringify({ phone: "13800138000" }));
      expect(new Headers(init?.headers).get("Content-Type")).toMatch(/application\/json/);
      return jsonResponse({ ok: true });
    });
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session: createSessionStore(),
    });

    await client.json(API_PATHS.auth.login, {
      method: "POST",
      body: { phone: "13800138000" },
    });
  });

  it("throws HttpError on non-2xx", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ error: { code: "NOT_FOUND" } }, 404));
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session: createSessionStore(),
    });

    await expect(client.json("/missing")).rejects.toBeInstanceOf(HttpError);
  });

  it("refreshes access token on 401 and retries once", async () => {
    const session = createSessionStore();
    session.setSession(sessionDto());
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = urlOf(input);
      if (url.endsWith(API_PATHS.auth.refresh)) {
        expect(JSON.parse(String(init?.body))).toEqual({
          refreshToken: "refresh-token-16+",
        });
        return jsonResponse(sessionDto({ accessToken: "access-2", refreshToken: "refresh-token-new" }));
      }
      const headers = new Headers(init?.headers);
      if (headers.get("Authorization") === "Bearer access-1") {
        return jsonResponse({ error: { code: "UNAUTHORIZED" } }, 401);
      }
      expect(headers.get("Authorization")).toBe("Bearer access-2");
      return jsonResponse({ flowers: 3 });
    });
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session,
    });

    await expect(client.json(`/users/${USER_ID}/flowers`)).resolves.toEqual({
      flowers: 3,
    });
    expect(session.getSession()?.accessToken).toBe("access-2");
    expect(session.getSession()?.refreshToken).toBe("refresh-token-new");
  });

  it("does not call refresh when anonymous request gets 401", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      expect(urlOf(input)).not.toContain(API_PATHS.auth.refresh);
      return jsonResponse({ error: { code: "UNAUTHORIZED" } }, 401);
    });
    const client = createApiClient({
      baseUrl: BASE,
      fetch: fetchMock,
      session: createSessionStore(),
    });

    await expect(
      client.json(API_PATHS.auth.login, {
        method: "POST",
        body: { phone: "13800138000", code: "000000" },
      }),
    ).rejects.toBeInstanceOf(HttpError);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

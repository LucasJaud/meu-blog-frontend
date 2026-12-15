import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { envState } = vi.hoisted(() => ({
  envState: { isMockEnabled: false, apiUrl: "" },
}));

vi.mock("@/app/env", () => ({ env: envState }));

import { clearCsrfToken } from "@/services/csrf";

import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./access-token";
import { refreshSession } from "./session-refresh";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

function csrfResponse() {
  return jsonResponse({ headerName: "X-XSRF-TOKEN", token: "csrf-token" });
}

function encodeBase64Url(value: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function createAccessToken(claims: object): string {
  return `${encodeBase64Url({ alg: "HS256", typ: "JWT" })}.${encodeBase64Url(
    claims,
  )}.signature`;
}

beforeEach(() => {
  envState.isMockEnabled = false;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  clearAccessToken();
  clearCsrfToken();
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearAccessToken();
  clearCsrfToken();
});

describe("refreshSession", () => {
  it("renova a sessão a partir do cookie e atualiza o token em memória", async () => {
    const accessToken = createAccessToken({
      sub: "lucas@dev.blog",
      name: "Lucas Pedro",
      role: "OWNER",
    });

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        accessToken,
        tokenType: "Bearer",
        expiresInSeconds: 3600,
      }),
    );

    const session = await refreshSession();

    expect(session).toEqual({
      accessToken,
      user: {
        id: "lucas@dev.blog",
        name: "Lucas Pedro",
        email: "lucas@dev.blog",
        role: "owner",
      },
    });
    expect(getAccessToken()).toBe(accessToken);

    const [, refreshInit] = fetchMock.mock.calls[1];
    const headers = new Headers(refreshInit?.headers);

    expect(refreshInit?.method).toBe("POST");
    expect(refreshInit?.credentials).toBe("include");
    expect(headers.get("X-XSRF-TOKEN")).toBe("csrf-token");
  });

  it("permanece anônimo quando a API responde 401", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));

    await expect(refreshSession()).resolves.toBeNull();
    expect(getAccessToken()).toBeNull();
  });

  it("propaga falha de rede sem limpar o access token em memória", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    setAccessToken("existing-token");

    await expect(refreshSession()).rejects.toThrow("offline");
    expect(getAccessToken()).toBe("existing-token");
  });

  it("compartilha um único refresh entre chamadas concorrentes", async () => {
    const accessToken = createAccessToken({
      sub: "lucas@dev.blog",
      role: "VISITOR",
    });

    let resolveRefresh: (response: Response) => void = () => {};
    const refreshResponse = new Promise<Response>((resolve) => {
      resolveRefresh = resolve;
    });

    fetchMock.mockImplementation((input) => {
      if (String(input).endsWith("/api/v1/auth/csrf")) {
        return Promise.resolve(csrfResponse());
      }

      return refreshResponse;
    });

    const first = refreshSession();
    const second = refreshSession();

    resolveRefresh(
      jsonResponse({
        accessToken,
        tokenType: "Bearer",
        expiresInSeconds: 3600,
      }),
    );

    const [firstSession, secondSession] = await Promise.all([first, second]);

    expect(firstSession).toEqual(secondSession);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("não chama a API quando o mock está habilitado", async () => {
    envState.isMockEnabled = true;

    await expect(refreshSession()).resolves.toBeNull();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

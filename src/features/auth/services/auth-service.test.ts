import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { envState } = vi.hoisted(() => ({
  envState: { isMockEnabled: true },
}));

vi.mock("@/app/env", () => ({ env: envState }));

import { authService } from "./auth-service";
import { MOCK_PASSWORD } from "./mock-auth";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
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
  envState.isMockEnabled = true;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("authService", () => {
  it("usa o back-end simulado quando o mock está habilitado", async () => {
    const session = await authService.login({
      email: "lucas@dev.blog",
      password: MOCK_PASSWORD,
    });

    expect(session.user.role).toBe("owner");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("autentica na API real e monta a sessão a partir do token", async () => {
    envState.isMockEnabled = false;

    const accessToken = createAccessToken({
      sub: "lucas@dev.blog",
      name: "Lucas Pedro",
      role: "OWNER",
    });

    fetchMock.mockResolvedValue(
      jsonResponse({
        accessToken,
        tokenType: "Bearer",
        expiresInSeconds: 3600,
      }),
    );

    const session = await authService.login({
      email: "lucas@dev.blog",
      password: "senha-segura",
    });

    expect(session).toEqual({
      accessToken,
      user: {
        id: "lucas@dev.blog",
        name: "Lucas Pedro",
        email: "lucas@dev.blog",
        role: "owner",
      },
    });

    const [url, init] = fetchMock.mock.calls[0];

    expect(url).toMatch(/\/api\/v1\/auth\/login$/);
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(
      JSON.stringify({
        username: "lucas@dev.blog",
        password: "senha-segura",
      }),
    );
  });

  it("traduz credenciais inválidas da API para uma mensagem amigável", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(
      authService.login({
        email: "lucas@dev.blog",
        password: "senha-incorreta",
      }),
    ).rejects.toThrow("E-mail ou senha inválidos.");
  });

  it("rejeita uma resposta com token inválido", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValue(
      jsonResponse({
        accessToken: "token-invalido",
        tokenType: "Bearer",
        expiresInSeconds: 3600,
      }),
    );

    await expect(
      authService.login({
        email: "lucas@dev.blog",
        password: "senha-segura",
      }),
    ).rejects.toThrow("Token de acesso inválido.");
  });
});

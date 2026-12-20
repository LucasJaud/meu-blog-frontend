import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { envState } = vi.hoisted(() => ({
  envState: { isMockEnabled: true, apiUrl: "" },
}));

vi.mock("@/app/env", () => ({ env: envState }));

import { clearCsrfToken } from "@/services/csrf";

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
  envState.isMockEnabled = true;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  clearCsrfToken();
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearCsrfToken();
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

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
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

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [url, init] = fetchMock.mock.calls[1];
    const headers = new Headers(init?.headers);

    expect(url).toMatch(/\/api\/v1\/auth\/login$/);
    expect(init?.method).toBe("POST");
    expect(headers.get("X-XSRF-TOKEN")).toBe("csrf-token");
    expect(init?.body).toBe(
      JSON.stringify({
        username: "lucas@dev.blog",
        password: "senha-segura",
      }),
    );
  });

  it("traduz credenciais inválidas da API para uma mensagem amigável", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));

    await expect(
      authService.login({
        email: "lucas@dev.blog",
        password: "senha-incorreta",
      }),
    ).rejects.toThrow("E-mail ou senha inválidos.");
  });

  it("preserva status e Retry-After quando o login excede o rate limit", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: "Limite de requisições excedido!" },
        { status: 429, headers: { "Retry-After": "15" } },
      ),
    );

    await expect(
      authService.login({
        email: "lucas@dev.blog",
        password: "senha-segura",
      }),
    ).rejects.toMatchObject({
      name: "AuthError",
      status: 429,
      retryAfterSeconds: 15,
      message: "Muitas requisições. Aguarde 15 segundos e tente novamente.",
    });
  });

  it("preserva status e Retry-After quando o cadastro excede o rate limit", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: "Limite de requisições excedido!" },
        { status: 429, headers: { "Retry-After": "20" } },
      ),
    );

    await expect(
      authService.register({
        name: "Novo Usuário",
        email: "novo@dev.blog",
        password: "senha-segura",
      }),
    ).rejects.toMatchObject({
      name: "AuthError",
      status: 429,
      retryAfterSeconds: 20,
      message: "Muitas requisições. Aguarde 20 segundos e tente novamente.",
    });
  });

  it("rejeita uma resposta com token inválido", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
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

  it("cadastra um usuário na API real com o e-mail no campo username", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          id: 1,
          username: "novo@dev.blog",
          name: "Novo Usuário",
          role: "VISITOR",
        },
        { status: 201 },
      ),
    );

    await expect(
      authService.register({
        name: "Novo Usuário",
        email: "novo@dev.blog",
        password: "senha-segura",
      }),
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [url, init] = fetchMock.mock.calls[1];
    const headers = new Headers(init?.headers);

    expect(url).toMatch(/\/api\/v1\/auth\/register$/);
    expect(init?.method).toBe("POST");
    expect(headers.get("X-XSRF-TOKEN")).toBe("csrf-token");
    expect(init?.body).toBe(
      JSON.stringify({
        name: "Novo Usuário",
        username: "novo@dev.blog",
        password: "senha-segura",
      }),
    );
  });

  it("traduz conflito de cadastro para uma mensagem amigável", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 409 }));

    await expect(
      authService.register({
        name: "Novo Usuário",
        email: "novo@dev.blog",
        password: "senha-segura",
      }),
    ).rejects.toThrow("Este e-mail já está cadastrado.");
  });

  it("não chama a API no logout quando o mock está habilitado", async () => {
    await expect(authService.logout()).resolves.toBeUndefined();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("chama o logout da API e limpa a sessão", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(authService.logout()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/v1\/auth\/logout$/);
  });

  it("não propaga falhas de rede no logout", async () => {
    envState.isMockEnabled = false;

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    fetchMock.mockRejectedValueOnce(new Error("offline"));

    await expect(authService.logout()).resolves.toBeUndefined();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/features/auth/services/access-token";

import { api, ApiError } from "./api";
import { clearCsrfToken } from "./csrf";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

function csrfResponse(token = "csrf-token") {
  return jsonResponse({ headerName: "X-XSRF-TOKEN", token });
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

describe("api", () => {
  it("envia JSON, credenciais e CSRF em mutação anônima", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "1" }));

    const result = await api.post<{ id: string }>("/articles", {
      title: "Artigo",
    });

    expect(result).toEqual({ id: "1" });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [csrfUrl, csrfInit] = fetchMock.mock.calls[0];
    const csrfHeaders = new Headers(csrfInit?.headers);

    expect(csrfUrl).toMatch(/\/api\/v1\/auth\/csrf$/);
    expect(csrfInit?.method).toBe("GET");
    expect(csrfInit?.credentials).toBe("include");
    expect(csrfHeaders.has("Authorization")).toBe(false);

    const [url, init] = fetchMock.mock.calls[1];
    const headers = new Headers(init?.headers);

    expect(url).toMatch(/\/articles$/);
    expect(init?.method).toBe("POST");
    expect(init?.credentials).toBe("include");
    expect(init?.body).toBe(JSON.stringify({ title: "Artigo" }));
    expect(headers.has("Authorization")).toBe(false);
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("X-XSRF-TOKEN")).toBe("csrf-token");
  });

  it("não busca CSRF em mutação autenticada por Bearer", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "1" }));
    setAccessToken("access-token");

    const result = await api.post<{ id: string }>("/articles", {
      title: "Artigo",
    });

    expect(result).toEqual({ id: "1" });
    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(url).toMatch(/\/articles$/);
    expect(headers.get("Authorization")).toBe("Bearer access-token");
    expect(headers.has("X-XSRF-TOKEN")).toBe(false);
  });

  it("lê o Retry-After e traduz 429 para mensagem amigável", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: "Limite de requisições excedido!" },
        { status: 429, headers: { "Retry-After": "42" } },
      ),
    );

    const error = await api.get("/articles").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 429,
      retryAfterSeconds: 42,
      message: "Muitas requisições. Aguarde 42 segundos e tente novamente.",
    });
  });

  it("usa mensagem padrão em 429 sem Retry-After", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: "Limite de requisições excedido!" },
        { status: 429 },
      ),
    );

    const error = await api.get("/articles").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 429,
      retryAfterSeconds: null,
      message:
        "Muitas requisições no momento. Aguarde alguns instantes e tente novamente.",
    });
  });

  it("não envia Authorization quando não há token", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));

    await api.get("/articles");

    const [, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(headers.has("Authorization")).toBe(false);
  });

  it("não busca o token CSRF para métodos seguros", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await api.get("/articles");

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/articles$/);
  });

  it("lança ApiError com status e corpo da resposta", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(
        jsonResponse({ message: "Não autorizado" }, { status: 401 }),
      ),
    );

    const error = await api.get("/articles/1").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      body: { message: "Não autorizado" },
      message: "Não autorizado",
    });
  });

  it("usa o campo msg quando o back-end não envia message", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          name: "InvalidCategoryException",
          msg: "Categoria nao existe!",
          datetime: "2026-12-17T12:00:00Z",
        },
        { status: 400 },
      ),
    );

    const error = await api.get("/articles/1").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      message: "Categoria nao existe!",
    });
  });

  it("retorna undefined para respostas sem conteúdo", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(api.delete("/articles/1")).resolves.toBeUndefined();
  });

  it("renova a sessão e repete a requisição em 401", async () => {
    const accessToken = createAccessToken({
      sub: "lucas@dev.blog",
      name: "Lucas Pedro",
      role: "OWNER",
    });

    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        accessToken,
        tokenType: "Bearer",
        expiresInSeconds: 3600,
      }),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "1" }));

    await expect(api.get("/articles")).resolves.toEqual({ id: "1" });

    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(getAccessToken()).toBe(accessToken);

    const [retryUrl, retryInit] = fetchMock.mock.calls[3];
    const retryHeaders = new Headers(retryInit?.headers);

    expect(retryUrl).toMatch(/\/articles$/);
    expect(retryHeaders.get("Authorization")).toBe(`Bearer ${accessToken}`);
  });

  it("não tenta refresh em 401 de endpoint de autenticação", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse());
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await expect(
      api.post("/api/v1/auth/login", { username: "a", password: "b" }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renova o token CSRF e repete uma única vez em 403", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse("token-1"));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 403 }));
    fetchMock.mockResolvedValueOnce(csrfResponse("token-2"));
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "1" }));

    await expect(api.post("/articles", {})).resolves.toEqual({ id: "1" });

    expect(fetchMock).toHaveBeenCalledTimes(4);

    const [, retryInit] = fetchMock.mock.calls[3];
    const retryHeaders = new Headers(retryInit?.headers);

    expect(retryHeaders.get("X-XSRF-TOKEN")).toBe("token-2");
  });

  it("não entra em loop quando o CSRF continua inválido", async () => {
    fetchMock.mockResolvedValueOnce(csrfResponse("token-1"));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 403 }));
    fetchMock.mockResolvedValueOnce(csrfResponse("token-2"));
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 403 }));

    await expect(api.post("/articles", {})).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearAccessToken,
  setAccessToken,
} from "@/features/auth/services/access-token";

import { api, ApiError } from "./api";

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  clearAccessToken();
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearAccessToken();
});

describe("api", () => {
  it("envia JSON, credenciais e token de acesso", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "1" }));
    setAccessToken("access-token");

    const result = await api.post<{ id: string }>("/articles", {
      title: "Artigo",
    });

    expect(result).toEqual({ id: "1" });
    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(url).toMatch(/\/articles$/);
    expect(init?.method).toBe("POST");
    expect(init?.credentials).toBe("include");
    expect(init?.body).toBe(JSON.stringify({ title: "Artigo" }));
    expect(headers.get("Authorization")).toBe("Bearer access-token");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("não envia Authorization quando não há token", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));

    await api.get("/articles");

    const [, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(headers.has("Authorization")).toBe(false);
  });

  it("lança ApiError com status e corpo da resposta", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "Não autorizado" }, { status: 401 }),
    );

    const error = await api.get("/me").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      body: { message: "Não autorizado" },
      message: "Não autorizado",
    });
  });

  it("retorna undefined para respostas sem conteúdo", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(api.delete("/articles/1")).resolves.toBeUndefined();
  });
});

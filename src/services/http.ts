import { env } from "@/app/env";

const baseUrl = (env.apiUrl ?? "").replace(/\/+$/, "");

export type ApiRequestOptions = Omit<
  RequestInit,
  "body" | "credentials"
> & {
  body?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(resolveErrorMessage(body, status));
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

function resolveErrorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null && "message" in body) {
    const { message } = body as { message?: unknown };

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return `A requisição falhou com o status ${status}.`;
}

export function buildUrl(path: string): string {
  if (/^https?:\/\//.test(path) || !baseUrl) {
    return path;
  }

  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();

  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("json")) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

/**
 * Camada HTTP de baixo nível: monta a URL, envia cookies e interpreta a
 * resposta. Autenticação, CSRF e renovação de sessão ficam em `api.ts` para
 * evitar dependências circulares.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers: initialHeaders, ...requestOptions } = options;
  const headers = new Headers(initialHeaders);
  const hasBody = body !== undefined;

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildUrl(path), {
    ...requestOptions,
    headers,
    credentials: "include",
    body: hasBody ? JSON.stringify(body) : undefined,
  });

  const responseBody = await readResponseBody(response);

  if (!response.ok) {
    throw new ApiError(response.status, responseBody);
  }

  return responseBody as T;
}

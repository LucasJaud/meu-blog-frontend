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
  readonly retryAfterSeconds: number | null;

  constructor(
    status: number,
    body: unknown,
    retryAfterSeconds: number | null = null,
  ) {
    super(resolveErrorMessage(body, status, retryAfterSeconds));
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const RATE_LIMIT_FALLBACK_MESSAGE =
  "Muitas requisições no momento. Aguarde alguns instantes e tente novamente.";

export function formatRateLimitMessage(seconds: number): string {
  const unit = seconds === 1 ? "segundo" : "segundos";

  return `Muitas requisições. Aguarde ${seconds} ${unit} e tente novamente.`;
}

export function parseRetryAfter(value: string | null): number | null {
  if (!value?.trim()) {
    return null;
  }

  const trimmed = value.trim();

  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return seconds > 0 ? seconds : null;
  }

  const dateMs = Date.parse(trimmed);

  if (Number.isNaN(dateMs)) {
    return null;
  }

  const seconds = Math.ceil((dateMs - Date.now()) / 1000);
  return seconds > 0 ? seconds : null;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function readMessageField(body: Record<string, unknown>): string | null {
  for (const field of ["message", "msg", "reason", "detail"]) {
    const value = body[field];

    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return null;
}

function resolveErrorMessage(
  body: unknown,
  status: number,
  retryAfterSeconds: number | null,
): string {
  if (status === 429) {
    return retryAfterSeconds
      ? formatRateLimitMessage(retryAfterSeconds)
      : RATE_LIMIT_FALLBACK_MESSAGE;
  }

  if (typeof body === "string" && body.trim()) {
    return body;
  }

  if (typeof body === "object" && body !== null) {
    const message = readMessageField(body as Record<string, unknown>);

    if (message) {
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
    const retryAfterSeconds =
      response.status === 429
        ? parseRetryAfter(response.headers.get("Retry-After"))
        : null;

    throw new ApiError(response.status, responseBody, retryAfterSeconds);
  }

  return responseBody as T;
}

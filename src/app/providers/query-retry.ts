import { ApiError } from "@/services/http";

/**
 * Repete a consulta uma única vez em falhas transitórias (rede/5xx). Erros de
 * cliente (4xx, incluindo 429 e 401) não são repetidos: uma nova tentativa não
 * resolveria o problema e ainda consumiria a cota do rate limit.
 */
export function shouldRetryQuery(
  failureCount: number,
  error: unknown,
): boolean {
  if (
    error instanceof ApiError &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return false;
  }

  return failureCount < 1;
}

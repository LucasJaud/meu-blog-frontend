import { apiFetch } from "./http";

export interface CsrfToken {
  headerName: string;
  token: string;
}

interface CsrfTokenResponse {
  headerName?: string;
  token?: string;
}

const FALLBACK_HEADER_NAME = "X-XSRF-TOKEN";
const CSRF_ENDPOINT = "/api/v1/auth/csrf";

let currentToken: CsrfToken | null = null;
let pending: Promise<CsrfToken | null> | null = null;
let generation = 0;

export function getCsrfToken(): CsrfToken | null {
  return currentToken;
}

export function clearCsrfToken(): void {
  currentToken = null;
  generation += 1;
  pending = null;
}

/**
 * Obtém o token CSRF do back-end uma única vez por sessão. Requisições
 * concorrentes compartilham a mesma busca.
 */
export function ensureCsrfToken(): Promise<CsrfToken | null> {
  if (currentToken) {
    return Promise.resolve(currentToken);
  }

  if (!pending) {
    const requestGeneration = generation;
    const request = fetchCsrfToken()
      .then((token) => {
        if (requestGeneration !== generation) {
          return currentToken;
        }
        if (!token) {
          return null;
        }
        currentToken = token;
        return currentToken;
      })
      .finally(() => {
        if (pending === request) {
          pending = null;
        }
      });
    pending = request;
  }

  return pending;
}

async function fetchCsrfToken(): Promise<CsrfToken | null> {
  try {
    const response = await apiFetch<CsrfTokenResponse>(CSRF_ENDPOINT, {
      method: "GET",
    });

    if (!response?.token) {
      return null;
    }

    return {
      headerName: response.headerName || FALLBACK_HEADER_NAME,
      token: response.token,
    };
  } catch {
    return null;
  }
}

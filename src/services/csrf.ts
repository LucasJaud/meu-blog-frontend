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

export function getCsrfToken(): CsrfToken | null {
  return currentToken;
}

export function clearCsrfToken(): void {
  currentToken = null;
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
    pending = loadCsrfToken().finally(() => {
      pending = null;
    });
  }

  return pending;
}

async function loadCsrfToken(): Promise<CsrfToken | null> {
  try {
    const response = await apiFetch<CsrfTokenResponse>(CSRF_ENDPOINT, {
      method: "GET",
    });

    if (!response?.token) {
      return null;
    }

    currentToken = {
      headerName: response.headerName || FALLBACK_HEADER_NAME,
      token: response.token,
    };

    return currentToken;
  } catch {
    clearCsrfToken();
    return null;
  }
}

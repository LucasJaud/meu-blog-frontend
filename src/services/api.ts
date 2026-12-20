import { getAccessToken } from "@/features/auth/services/access-token";
import { refreshSession } from "@/features/auth/services/session-refresh";

import { clearCsrfToken, ensureCsrfToken } from "./csrf";
import {
  apiFetch,
  ApiError,
  type ApiRequestOptions,
} from "./http";

export { ApiError };
export type { ApiRequestOptions };

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const AUTH_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/refresh",
  "/api/v1/auth/logout",
];

interface InternalRequestOptions extends ApiRequestOptions {
  retryAuth?: boolean;
  retryCsrf?: boolean;
}

function isAuthPath(path: string): boolean {
  return AUTH_PATHS.some((authPath) => path.endsWith(authPath));
}

function isMutating(method: string): boolean {
  return MUTATING_METHODS.has(method);
}

async function send<T>(
  path: string,
  options: ApiRequestOptions,
): Promise<T> {
  const { headers: initialHeaders, ...requestOptions } = options;
  const headers = new Headers(initialHeaders);
  const method = (requestOptions.method ?? "GET").toUpperCase();
  const token = getAccessToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // O back-end dispensa CSRF quando há `Authorization: Bearer`. Buscar o
  // token apenas em requisições anônimas evita gastar cota do rate limit de
  // autenticação em mutações autenticadas.
  if (isMutating(method) && !token && !headers.has("X-XSRF-TOKEN")) {
    const csrf = await ensureCsrfToken();

    if (csrf) {
      headers.set(csrf.headerName, csrf.token);
    }
  }

  return apiFetch<T>(path, {
    ...requestOptions,
    method,
    headers,
  });
}

async function request<T>(
  path: string,
  options: InternalRequestOptions = {},
): Promise<T> {
  const { retryAuth = false, retryCsrf = false, ...apiOptions } = options;
  const method = (apiOptions.method ?? "GET").toUpperCase();

  try {
    return await send<T>(path, apiOptions);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      !retryAuth &&
      !isAuthPath(path)
    ) {
      const session = await refreshSession();

      if (session) {
        return request<T>(path, { ...options, retryAuth: true });
      }
    }

    if (
      error instanceof ApiError &&
      error.status === 403 &&
      isMutating(method) &&
      !retryCsrf &&
      !getAccessToken()
    ) {
      // Um 403 inesperado em método mutável pode indicar token CSRF
      // desatualizado. Renova o token e tenta uma única vez.
      clearCsrfToken();

      return request<T>(path, { ...options, retryCsrf: true });
    }

    throw error;
  }
}

export const api = {
  get<T>(path: string, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: "GET" });
  },
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: "POST", body });
  },
  put<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: "PUT", body });
  },
  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: "PATCH", body });
  },
  delete<T>(path: string, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: "DELETE" });
  },
};

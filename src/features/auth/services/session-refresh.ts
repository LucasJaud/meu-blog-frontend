import { env } from "@/app/env";
import type { AuthSession } from "@/features/auth/types/auth";
import { clearCsrfToken, ensureCsrfToken } from "@/services/csrf";
import { ApiError, apiFetch } from "@/services/http";

import { clearAccessToken, setAccessToken } from "./access-token";
import { createUserFromAccessToken } from "./jwt";

interface RefreshResponse {
  accessToken?: string;
}

const REFRESH_LOCK_NAME = "blog-auth-refresh";

let inFlight: Promise<AuthSession | null> | null = null;

/**
 * Renova a sessão usando o cookie HttpOnly. Chamadas concorrentes na mesma aba
 * compartilham a requisição; em navegadores com Web Locks, abas diferentes
 * serializam o refresh para não disputar o mesmo token.
 */
export function refreshSession(): Promise<AuthSession | null> {
  if (env.isMockEnabled) {
    return Promise.resolve(null);
  }

  if (!inFlight) {
    inFlight = withRefreshLock(performRefresh).finally(() => {
      inFlight = null;
    });
  }

  return inFlight;
}

function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(REFRESH_LOCK_NAME, task);
  }

  return task();
}

async function performRefresh(): Promise<AuthSession | null> {
  try {
    const csrf = await ensureCsrfToken();
    const headers = new Headers();

    if (csrf) {
      headers.set(csrf.headerName, csrf.token);
    }

    const response = await apiFetch<RefreshResponse>("/api/v1/auth/refresh", {
      method: "POST",
      headers,
    });

    if (!response?.accessToken) {
      clearAccessToken();
      return null;
    }

    const user = createUserFromAccessToken(response.accessToken);

    if (!user) {
      clearAccessToken();
      return null;
    }

    setAccessToken(response.accessToken);

    return { accessToken: response.accessToken, user };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      if (error.status === 403) {
        clearCsrfToken();
      }
      clearAccessToken();
      return null;
    }

    throw error;
  }
}

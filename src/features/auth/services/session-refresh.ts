import { env } from "@/app/env";
import type { AuthSession } from "@/features/auth/types/auth";
import { ensureCsrfToken } from "@/services/csrf";
import { apiFetch } from "@/services/http";

import { clearAccessToken, setAccessToken } from "./access-token";
import { createUserFromAccessToken } from "./jwt";

interface RefreshResponse {
  accessToken?: string;
}

let inFlight: Promise<AuthSession | null> | null = null;

/**
 * Renova a sessão usando o cookie HttpOnly. Chamadas concorrentes compartilham
 * a mesma requisição, então abas/efeitos simultâneos geram apenas um refresh.
 */
export function refreshSession(): Promise<AuthSession | null> {
  if (env.isMockEnabled) {
    return Promise.resolve(null);
  }

  if (!inFlight) {
    inFlight = performRefresh().finally(() => {
      inFlight = null;
    });
  }

  return inFlight;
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
  } catch {
    clearAccessToken();
    return null;
  }
}

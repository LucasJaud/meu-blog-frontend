import { env } from "@/app/env";
import type {
  AuthSession,
  LoginCredentials,
  RegisterCredentials,
} from "@/features/auth/types/auth";
import { api, ApiError } from "@/services/api";

import { AuthError } from "./auth-error";
import { createUserFromAccessToken } from "./jwt";
import { mockLogin } from "./mock-auth";
import { refreshSession } from "./session-refresh";

interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

async function loginWithRealApi(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  try {
    const response = await api.post<LoginResponse>("/api/v1/auth/login", {
      username: credentials.email,
      password: credentials.password,
    });

    if (!response?.accessToken) {
      throw new AuthError("Resposta de autenticação inválida.");
    }

    const user = createUserFromAccessToken(response.accessToken);

    if (!user) {
      throw new AuthError("Token de acesso inválido.");
    }

    return { accessToken: response.accessToken, user };
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        throw new AuthError("E-mail ou senha inválidos.");
      }

      throw new AuthError(error.message, {
        status: error.status,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }

    throw new AuthError(
      "Não foi possível conectar ao serviço de autenticação.",
    );
  }
}

async function registerWithRealApi(
  credentials: RegisterCredentials,
): Promise<void> {
  try {
    await api.post("/api/v1/auth/register", {
      name: credentials.name,
      username: credentials.email,
      password: credentials.password,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 409) {
        throw new AuthError("Este e-mail já está cadastrado.");
      }

      throw new AuthError(error.message, {
        status: error.status,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }

    throw new AuthError(
      "Não foi possível conectar ao serviço de autenticação.",
    );
  }
}

export const authService = {
  login(credentials: LoginCredentials): Promise<AuthSession> {
    if (env.isMockEnabled) {
      return mockLogin(credentials);
    }

    return loginWithRealApi(credentials);
  },
  async register(credentials: RegisterCredentials): Promise<void> {
    if (env.isMockEnabled) {
      return;
    }

    await registerWithRealApi(credentials);
  },
  refresh(): Promise<AuthSession | null> {
    return refreshSession();
  },
  async logout(): Promise<void> {
    if (env.isMockEnabled) {
      return;
    }

    try {
      await api.post("/api/v1/auth/logout");
    } catch {
      // Logout é best effort: o estado local já foi limpo.
    }
  },
};

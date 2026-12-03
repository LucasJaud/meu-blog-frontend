import { env } from "@/app/env";
import type {
  AuthSession,
  LoginCredentials,
} from "@/features/auth/types/auth";

import { AuthError } from "./auth-error";
import { mockLogin } from "./mock-auth";

async function loginWithRealApi(): Promise<AuthSession> {
  // TODO: implementar quando o contrato real de autenticação estiver definido.
  throw new AuthError(
    "O serviço de autenticação real ainda não está disponível.",
  );
}

export const authService = {
  login(credentials: LoginCredentials): Promise<AuthSession> {
    if (env.isMockEnabled) {
      return mockLogin(credentials);
    }

    return loginWithRealApi();
  },
};

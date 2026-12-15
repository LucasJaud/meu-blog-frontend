import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { env } from "@/app/env";
import {
  clearAccessToken,
  setAccessToken,
} from "@/features/auth/services/access-token";
import { AuthError } from "@/features/auth/services/auth-error";
import { authService } from "@/features/auth/services/auth-service";
import { createUserFromAccessToken } from "@/features/auth/services/jwt";
import { refreshSession } from "@/features/auth/services/session-refresh";
import type {
  AuthUser,
  LoginCredentials,
} from "@/features/auth/types/auth";

import { AuthContext } from "./auth-context";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(
    () => !env.isMockEnabled,
  );

  useEffect(() => {
    if (env.isMockEnabled) {
      return;
    }

    let active = true;

    refreshSession()
      .then((session) => {
        if (active && session) {
          setUser(session.user);
        }
      })
      .catch(() => {
        // Falha transitória de rede não deve quebrar o bootstrap da sessão.
      })
      .finally(() => {
        if (active) {
          setIsBootstrapping(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const session = await authService.login(credentials);

    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const loginWithToken = useCallback((accessToken: string) => {
    const authenticatedUser = createUserFromAccessToken(accessToken);

    if (!authenticatedUser) {
      throw new AuthError("Token de acesso inválido.");
    }

    setAccessToken(accessToken);
    setUser(authenticatedUser);
  }, []);

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
    void authService.logout();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isMockEnabled: env.isMockEnabled,
      isBootstrapping,
      login,
      loginWithToken,
      logout,
    }),
    [user, isBootstrapping, login, loginWithToken, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

import { useCallback, useMemo, useState, type ReactNode } from "react";

import { env } from "@/app/env";
import {
  clearAccessToken,
  setAccessToken,
} from "@/features/auth/services/access-token";
import { authService } from "@/features/auth/services/auth-service";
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

  const login = useCallback(async (credentials: LoginCredentials) => {
    const session = await authService.login(credentials);

    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isMockEnabled: env.isMockEnabled,
      login,
      logout,
    }),
    [user, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

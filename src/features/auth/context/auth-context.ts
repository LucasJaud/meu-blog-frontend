import { createContext, useContext } from "react";

import type {
  AuthUser,
  LoginCredentials,
} from "@/features/auth/types/auth";

export interface AuthContextData {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isMockEnabled: boolean;
  isBootstrapping: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  loginWithToken: (accessToken: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextData | undefined>(
  undefined,
);

export function useAuth(): AuthContextData {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

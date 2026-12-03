import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
} from "@/features/auth/types/auth";

import { AuthError } from "./auth-error";

export const MOCK_PASSWORD = "mock123";

const MOCK_DELAY_MS = 300;

interface MockAccount {
  email: string;
  user: AuthUser;
}

export const mockAccounts: readonly MockAccount[] = [
  {
    email: "lucas@dev.blog",
    user: {
      id: "owner-1",
      name: "Lucas Pedro",
      email: "lucas@dev.blog",
      role: "owner",
    },
  },
  {
    email: "admin@dev.blog",
    user: {
      id: "admin-1",
      name: "Administrador",
      email: "admin@dev.blog",
      role: "admin",
    },
  },
  {
    email: "visitor@dev.blog",
    user: {
      id: "visitor-1",
      name: "Visitante",
      email: "visitor@dev.blog",
      role: "visitor",
    },
  },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function mockLogin({
  email,
  password,
}: LoginCredentials): Promise<AuthSession> {
  await wait(MOCK_DELAY_MS);

  const normalizedEmail = email.trim().toLowerCase();
  const account = mockAccounts.find(
    (item) => item.email === normalizedEmail,
  );

  if (!account || password !== MOCK_PASSWORD) {
    throw new AuthError("E-mail ou senha inválidos.");
  }

  return {
    accessToken: `mock-access-token:${account.user.id}`,
    user: account.user,
  };
}

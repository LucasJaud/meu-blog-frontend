import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type { AuthSession } from "@/features/auth/types/auth";

import { AuthError } from "./auth-error";
import { MOCK_PASSWORD, mockAccounts, mockLogin } from "./mock-auth";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

type LoginResult =
  | { status: "fulfilled"; session: AuthSession }
  | { status: "rejected"; error: unknown };

async function runLogin(
  email: string,
  password: string,
): Promise<LoginResult> {
  const settled = mockLogin({ email, password }).then(
    (session): LoginResult => ({ status: "fulfilled", session }),
    (error): LoginResult => ({ status: "rejected", error }),
  );

  await vi.advanceTimersByTimeAsync(400);

  return settled;
}

describe("mockLogin", () => {
  it("autentica o owner e normaliza o e-mail", async () => {
    const result = await runLogin(
      "  LUCAS@DEV.BLOG  ",
      MOCK_PASSWORD,
    );

    expect(result.status).toBe("fulfilled");

    if (result.status === "fulfilled") {
      expect(result.session.accessToken).toBe(
        "mock-access-token:owner-1",
      );
      expect(result.session.user.role).toBe("owner");
      expect(result.session.user.email).toBe("lucas@dev.blog");
    }
  });

  it("autentica o admin", async () => {
    const result = await runLogin("admin@dev.blog", MOCK_PASSWORD);

    expect(result.status).toBe("fulfilled");

    if (result.status === "fulfilled") {
      expect(result.session.user.role).toBe("admin");
    }
  });

  it("autentica o visitante", async () => {
    const result = await runLogin(
      "visitor@dev.blog",
      MOCK_PASSWORD,
    );

    expect(result.status).toBe("fulfilled");

    if (result.status === "fulfilled") {
      expect(result.session.user.role).toBe("visitor");
    }
  });

  it("rejeita senha incorreta", async () => {
    const result = await runLogin("lucas@dev.blog", "senha-incorreta");

    expect(result.status).toBe("rejected");

    if (result.status === "rejected") {
      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error).toHaveProperty(
        "message",
        "E-mail ou senha inválidos.",
      );
    }
  });

  it("rejeita e-mail não cadastrado", async () => {
    const result = await runLogin(
      "desconhecido@dev.blog",
      MOCK_PASSWORD,
    );

    expect(result.status).toBe("rejected");

    if (result.status === "rejected") {
      expect(result.error).toHaveProperty(
        "message",
        "E-mail ou senha inválidos.",
      );
    }
  });

  it("mantém uma conta para cada papel", () => {
    expect(mockAccounts.map(({ user }) => user.role).sort()).toEqual([
      "admin",
      "owner",
      "visitor",
    ]);
  });
});

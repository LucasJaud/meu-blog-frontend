import { beforeEach, describe, expect, it, vi } from "vitest";

const { envState } = vi.hoisted(() => ({
  envState: { isMockEnabled: true },
}));

vi.mock("@/app/env", () => ({ env: envState }));

import { authService } from "./auth-service";
import { MOCK_PASSWORD } from "./mock-auth";

describe("authService", () => {
  beforeEach(() => {
    envState.isMockEnabled = true;
  });

  it("usa o back-end simulado quando o mock está habilitado", async () => {
    const session = await authService.login({
      email: "lucas@dev.blog",
      password: MOCK_PASSWORD,
    });

    expect(session.user.role).toBe("owner");
  });

  it("falha de forma explícita quando o mock está desabilitado", async () => {
    envState.isMockEnabled = false;

    await expect(
      authService.login({
        email: "lucas@dev.blog",
        password: MOCK_PASSWORD,
      }),
    ).rejects.toThrow(
      "O serviço de autenticação real ainda não está disponível.",
    );
  });
});

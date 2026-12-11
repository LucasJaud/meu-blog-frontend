// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { envState, refreshSessionMock } = vi.hoisted(() => ({
  envState: { isMockEnabled: false, apiUrl: "" },
  refreshSessionMock: vi.fn(),
}));

vi.mock("@/app/env", () => ({ env: envState }));

vi.mock("@/features/auth/services/session-refresh", () => ({
  refreshSession: refreshSessionMock,
}));

vi.mock("@/features/auth/services/auth-service", () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

import { AuthProvider } from "./auth-provider";
import { useAuth } from "./auth-context";

function SessionProbe() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  return (
    <div>
      <span data-testid="is-bootstrapping">{String(isBootstrapping)}</span>
      <span data-testid="is-authenticated">{String(isAuthenticated)}</span>
      <span data-testid="user-name">{user?.name ?? ""}</span>
    </div>
  );
}

function renderProvider() {
  render(
    <AuthProvider>
      <SessionProbe />
    </AuthProvider>,
  );
}

beforeEach(() => {
  envState.isMockEnabled = false;
  refreshSessionMock.mockReset();
});

afterEach(cleanup);

describe("AuthProvider", () => {
  it("restaura a sessão a partir do refresh ao montar", async () => {
    refreshSessionMock.mockResolvedValue({
      accessToken: "access-token",
      user: {
        id: "lucas@dev.blog",
        name: "Lucas Pedro",
        email: "lucas@dev.blog",
        role: "owner",
      },
    });

    renderProvider();

    expect(screen.getByTestId("is-bootstrapping").textContent).toBe("true");

    await waitFor(() => {
      expect(screen.getByTestId("is-bootstrapping").textContent).toBe("false");
    });

    expect(screen.getByTestId("is-authenticated").textContent).toBe("true");
    expect(screen.getByTestId("user-name").textContent).toBe("Lucas Pedro");
  });

  it("mantém o usuário anônimo quando não há refresh válido", async () => {
    refreshSessionMock.mockResolvedValue(null);

    renderProvider();

    await waitFor(() => {
      expect(screen.getByTestId("is-bootstrapping").textContent).toBe("false");
    });

    expect(screen.getByTestId("is-authenticated").textContent).toBe("false");
    expect(screen.getByTestId("user-name").textContent).toBe("");
  });

  it("não faz bootstrap no modo mock", async () => {
    envState.isMockEnabled = true;

    renderProvider();

    expect(screen.getByTestId("is-bootstrapping").textContent).toBe("false");
    expect(refreshSessionMock).not.toHaveBeenCalled();
  });
});

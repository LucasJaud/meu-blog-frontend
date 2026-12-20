// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { registerMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
}));

vi.mock("@/features/auth/services/auth-service", () => ({
  authService: {
    register: registerMock,
  },
}));

import {
  AuthContext,
  type AuthContextData,
} from "@/features/auth/context/auth-context";
import { AuthError } from "@/features/auth/services/auth-error";

import { RegisterPage } from "./register-page";

afterEach(cleanup);

beforeEach(() => {
  registerMock.mockReset();
  registerMock.mockResolvedValue(undefined);
});

function renderPage() {
  const login = vi.fn().mockResolvedValue(undefined);
  const value: AuthContextData = {
    user: null,
    isAuthenticated: false,
    isMockEnabled: false,
    isBootstrapping: false,
    login,
    loginWithToken: () => {},
    logout: () => {},
  };

  return {
    login,
    ...render(
      <MemoryRouter>
        <AuthContext.Provider value={value}>
          <RegisterPage />
        </AuthContext.Provider>
      </MemoryRouter>,
    ),
  };
}

describe("RegisterPage", () => {
  it("exibe os campos de cadastro", () => {
    renderPage();

    expect(screen.getByLabelText(/nome/i)).toBeTruthy();
    expect(screen.getByLabelText(/e-mail/i)).toBeTruthy();
    expect(screen.getByLabelText(/^senha$/i)).toBeTruthy();
    expect(screen.getByLabelText(/confirmar senha/i)).toBeTruthy();
  });

  it("valida senhas diferentes antes de enviar", async () => {
    const user = userEvent.setup();

    renderPage();

    await user.type(screen.getByLabelText(/nome/i), "Lucas");
    await user.type(screen.getByLabelText(/e-mail/i), "lucas@example.com");
    await user.type(screen.getByLabelText(/^senha$/i), "senha-segura");
    await user.type(screen.getByLabelText(/confirmar senha/i), "outra-senha");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));

    expect(await screen.findByText("As senhas não coincidem.")).toBeTruthy();
    expect(registerMock).not.toHaveBeenCalled();
  });

  it("cadastra e faz login automático com os dados informados", async () => {
    const user = userEvent.setup();

    const { login } = renderPage();

    await user.type(screen.getByLabelText(/nome/i), "Lucas");
    await user.type(screen.getByLabelText(/e-mail/i), "lucas@example.com");
    await user.type(screen.getByLabelText(/^senha$/i), "senha-segura");
    await user.type(screen.getByLabelText(/confirmar senha/i), "senha-segura");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        name: "Lucas",
        email: "lucas@example.com",
        password: "senha-segura",
      });
    });

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "lucas@example.com",
        password: "senha-segura",
      });
    });
  });

  it("exibe a mensagem de erro retornada pelo serviço", async () => {
    const user = userEvent.setup();
    registerMock.mockRejectedValue(
      new Error("Este e-mail já está cadastrado."),
    );

    renderPage();

    await user.type(screen.getByLabelText(/nome/i), "Lucas");
    await user.type(screen.getByLabelText(/e-mail/i), "lucas@example.com");
    await user.type(screen.getByLabelText(/^senha$/i), "senha-segura");
    await user.type(screen.getByLabelText(/confirmar senha/i), "senha-segura");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));

    expect(
      await screen.findByText("Este e-mail já está cadastrado."),
    ).toBeTruthy();
  });

  it("exibe o erro e bloqueia o envio durante o cooldown de 429", async () => {
    const user = userEvent.setup();
    registerMock.mockRejectedValue(
      new AuthError(
        "Muitas requisições. Aguarde 30 segundos e tente novamente.",
        { status: 429, retryAfterSeconds: 30 },
      ),
    );

    renderPage();

    await user.type(screen.getByLabelText(/nome/i), "Lucas");
    await user.type(screen.getByLabelText(/e-mail/i), "lucas@example.com");
    await user.type(screen.getByLabelText(/^senha$/i), "senha-segura");
    await user.type(screen.getByLabelText(/confirmar senha/i), "senha-segura");
    await user.click(screen.getByRole("button", { name: /criar conta/i }));

    expect(
      await screen.findByText(
        "Muitas requisições. Aguarde 30 segundos e tente novamente.",
      ),
    ).toBeTruthy();

    const submitButton = screen.getByRole("button", {
      name: /aguarde 30s/i,
    }) as HTMLButtonElement;

    expect(submitButton.disabled).toBe(true);
  });
});

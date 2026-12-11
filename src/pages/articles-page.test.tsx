// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  AuthContext,
  type AuthContextData,
} from "@/features/auth/context/auth-context";
import type { AuthUser } from "@/features/auth/types/auth";

import { ArticlesPage } from "./articles-page";

afterEach(cleanup);

const owner: AuthUser = {
  id: "owner-1",
  name: "Lucas Pedro",
  email: "lucas@dev.blog",
  role: "owner",
};

function renderPage(user: AuthUser | null) {
  const value: AuthContextData = {
    user,
    isAuthenticated: user !== null,
    isMockEnabled: false,
    isBootstrapping: false,
    login: async () => {},
    loginWithToken: () => {},
    logout: () => {},
  };

  return render(
    <AuthContext.Provider value={value}>
      <ArticlesPage />
    </AuthContext.Provider>,
  );
}

describe("ArticlesPage", () => {
  it("exibe o botão de adicionar para o owner", () => {
    renderPage(owner);

    expect(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    ).toBeTruthy();
  });

  it.each([
    ["admin", { ...owner, role: "admin" } as AuthUser],
    ["visitor", { ...owner, role: "visitor" } as AuthUser],
  ])("não renderiza o botão para %s", (_label, user) => {
    renderPage(user);

    expect(
      screen.queryByRole("button", { name: /adicionar postagem/i }),
    ).toBeNull();
  });

  it("não renderiza o botão para usuário não autenticado", () => {
    renderPage(null);

    expect(
      screen.queryByRole("button", { name: /adicionar postagem/i }),
    ).toBeNull();
  });
});

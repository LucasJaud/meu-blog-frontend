// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { listPostsMock, listCategoriesMock } = vi.hoisted(() => ({
  listPostsMock: vi.fn(),
  listCategoriesMock: vi.fn(),
}));

vi.mock("@/features/articles/services/posts-service", () => ({
  listPosts: listPostsMock,
  createPost: vi.fn(),
  getPostBySlug: vi.fn(),
}));

vi.mock("@/features/articles/services/categories-service", () => ({
  listCategories: listCategoriesMock,
  createCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));

import {
  AuthContext,
  type AuthContextData,
} from "@/features/auth/context/auth-context";
import type { AuthUser } from "@/features/auth/types/auth";

import { ArticlesPage } from "./articles-page";

afterEach(cleanup);

beforeEach(() => {
  listPostsMock.mockReset();
  listCategoriesMock.mockReset();
  listCategoriesMock.mockResolvedValue([
    { id: 1, name: "java" },
    { id: 2, name: "arquitetura" },
  ]);
  listPostsMock.mockResolvedValue({
    content: [
      {
        id: 1,
        slug: "postagem-de-teste",
        title: "Postagem de teste",
        content: "Conteúdo com #java",
        category: { id: 1, name: "java" },
        createdAt: "2026-12-17T12:00:00Z",
        updatedAt: "2026-12-17T12:00:00Z",
        draft: false,
      },
    ],
    totalElements: 1,
    totalPages: 1,
    number: 0,
    size: 6,
    first: true,
    last: true,
  });
});

const owner: AuthUser = {
  id: "owner-1",
  name: "Lucas Pedro",
  email: "lucas@dev.blog",
  role: "owner",
};

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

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
    <MemoryRouter>
      <QueryClientProvider client={createQueryClient()}>
        <AuthContext.Provider value={value}>
          <ArticlesPage />
        </AuthContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("ArticlesPage", () => {
  it("exibe os botões de gerenciar postagens e categorias para o owner", async () => {
    renderPage(owner);

    expect(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /categorias/i }),
    ).toBeTruthy();

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
  });

  it("exibe os botões para o admin", async () => {
    renderPage({ ...owner, role: "admin" });

    expect(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /categorias/i }),
    ).toBeTruthy();

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
  });

  it("não renderiza os botões de gerenciamento para visitante", async () => {
    renderPage({ ...owner, role: "visitor" });

    expect(
      screen.queryByRole("button", { name: /adicionar postagem/i }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /categorias/i }),
    ).toBeNull();

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
  });

  it("não renderiza os botões de gerenciamento para usuário não autenticado", async () => {
    renderPage(null);

    expect(
      screen.queryByRole("button", { name: /adicionar postagem/i }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /categorias/i }),
    ).toBeNull();

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
  });

  it("exibe as categorias da API no filtro em formato de dropdown", async () => {
    renderPage(null);

    const select = screen.getByLabelText("Categoria:");

    expect(select.tagName).toBe("SELECT");
    expect(await screen.findByRole("option", { name: "java" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "arquitetura" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Todas" })).toBeTruthy();
  });

  it("envia a categoria selecionada como filtro da listagem", async () => {
    const user = userEvent.setup();
    renderPage(null);

    const select = screen.getByLabelText("Categoria:");
    await screen.findByRole("option", { name: "java" });
    await user.selectOptions(select, "java");
    await user.click(screen.getByRole("button", { name: /filtrar/i }));

    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, category: "java" }),
    );
  });

  it("limpa o filtro de categoria ao clicar em limpar", async () => {
    const user = userEvent.setup();
    renderPage(null);

    const select = screen.getByLabelText("Categoria:");
    await screen.findByRole("option", { name: "java" });
    await user.selectOptions(select, "java");
    await user.click(screen.getByRole("button", { name: /filtrar/i }));
    await user.click(screen.getByRole("button", { name: /limpar/i }));

    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, category: undefined }),
    );
  });

  it("exibe o filtro de tipo de postagem apenas para o owner", async () => {
    renderPage(owner);

    expect(screen.getByRole("group", { name: "Tipo:" })).toBeTruthy();

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
  });

  it("não exibe o filtro de tipo de postagem para admin, visitante ou visitante anônimo", async () => {
    const { unmount } = renderPage({ ...owner, role: "admin" });
    expect(screen.queryByRole("group", { name: "Tipo:" })).toBeNull();
    unmount();

    const visitorRender = renderPage({ ...owner, role: "visitor" });
    expect(screen.queryByRole("group", { name: "Tipo:" })).toBeNull();
    visitorRender.unmount();

    renderPage(null);
    expect(screen.queryByRole("group", { name: "Tipo:" })).toBeNull();
  });

  it("filtra rascunhos, todas e publicadas ao trocar o tipo", async () => {
    const user = userEvent.setup();
    renderPage(owner);

    const draftsButton = screen.getByRole("button", { name: "Rascunhos" });
    const allButton = screen.getByRole("button", { name: "Todas" });
    const publishedButton = screen.getByRole("button", { name: "Publicadas" });

    expect(publishedButton.getAttribute("aria-pressed")).toBe("true");

    await user.click(draftsButton);

    expect(draftsButton.getAttribute("aria-pressed")).toBe("true");
    expect(publishedButton.getAttribute("aria-pressed")).toBe("false");
    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, postType: "DRAFT" }),
    );

    await user.click(allButton);

    expect(allButton.getAttribute("aria-pressed")).toBe("true");
    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, postType: "ALL" }),
    );

    await user.click(publishedButton);

    expect(publishedButton.getAttribute("aria-pressed")).toBe("true");
    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, postType: "NORMAL" }),
    );
  });

  it("limpa o filtro de tipo de postagem ao clicar em limpar", async () => {
    const user = userEvent.setup();
    renderPage(owner);

    await user.click(screen.getByRole("button", { name: "Todas" }));

    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ postType: "ALL" }),
    );

    await user.click(screen.getByRole("button", { name: /limpar/i }));

    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ postType: "NORMAL" }),
    );
  });

  it("não envia postType=DRAFT para o backend quando não é owner", async () => {
    renderPage({ ...owner, role: "admin" });

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();

    expect(listPostsMock).toHaveBeenCalledWith(
      expect.objectContaining({ postType: "NORMAL" }),
    );
  });

  it("exibe a paginação numérica e navega ao clicar em uma página", async () => {
    const user = userEvent.setup();
    listPostsMock.mockResolvedValue({
      content: [
        {
          id: 1,
          slug: "postagem-de-teste",
          title: "Postagem de teste",
          content: "Conteúdo com #java",
          category: { id: 1, name: "java" },
          createdAt: "2026-12-17T12:00:00Z",
          updatedAt: "2026-12-17T12:00:00Z",
          draft: false,
        },
      ],
      totalElements: 8,
      totalPages: 2,
      number: 0,
      size: 6,
      first: true,
      last: false,
    });

    renderPage(null);

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Página 1" }).getAttribute(
        "aria-current",
      ),
    ).toBe("page");

    await user.click(screen.getByRole("button", { name: "Página 2" }));

    expect(listPostsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1 }),
    );
  });

  it("exibe apenas o texto de página única quando não há mais páginas", async () => {
    renderPage(null);

    expect(await screen.findByText("Postagem de teste")).toBeTruthy();
    expect(
      screen.queryByRole("navigation", { name: "Paginação das postagens" }),
    ).toBeNull();
  });
});

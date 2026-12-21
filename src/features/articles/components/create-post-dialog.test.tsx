// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { listCategoriesMock, createCategoryMock, createPostMock } =
  vi.hoisted(() => ({
    listCategoriesMock: vi.fn(),
    createCategoryMock: vi.fn(),
    createPostMock: vi.fn(),
  }));

vi.mock("@/features/articles/services/categories-service", () => ({
  listCategories: listCategoriesMock,
  createCategory: createCategoryMock,
  deleteCategory: vi.fn(),
}));

vi.mock("@/features/articles/services/posts-service", () => ({
  listPosts: vi.fn(),
  createPost: createPostMock,
  getPostBySlug: vi.fn(),
}));

import { CreatePostDialog } from "./create-post-dialog";

afterEach(cleanup);

beforeEach(() => {
  listCategoriesMock.mockReset();
  createCategoryMock.mockReset();
  createPostMock.mockReset();
  listCategoriesMock.mockResolvedValue([{ id: 1, name: "java" }]);
  createPostMock.mockResolvedValue({
    id: 10,
    slug: "nova-postagem",
    title: "Nova postagem",
    content: "Conteúdo #spring",
    category: { id: 1, name: "java" },
    createdAt: "2026-12-17T12:00:00Z",
    updatedAt: "2026-12-17T12:00:00Z",
    draft: false,
  });
});

function renderDialog() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CreatePostDialog />
    </QueryClientProvider>,
  );
}

describe("CreatePostDialog", () => {
  it("abre o modal ao acionar o botão", async () => {
    const user = userEvent.setup();

    renderDialog();

    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("exibe os campos do formulário sem o campo de imagem de capa", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    expect(screen.getByLabelText(/título/i)).toBeTruthy();
    expect(screen.getByLabelText(/categoria/i)).toBeTruthy();
    expect(screen.getByLabelText(/conteúdo/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /postar/i })).toBeTruthy();
    expect(screen.queryByLabelText(/imagem de capa/i)).toBeNull();
  });

  it("valida os campos obrigatórios", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );
    await screen.findByRole("option", { name: "java" });

    await user.click(screen.getByRole("button", { name: /postar/i }));

    expect(await screen.findByText("Informe o título.")).toBeTruthy();
    expect(screen.getByText("Selecione uma categoria.")).toBeTruthy();
    expect(screen.getByText("Informe o conteúdo.")).toBeTruthy();
    expect(createPostMock).not.toHaveBeenCalled();
  });

  it("envia a postagem com os dados preenchidos", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    await screen.findByRole("option", { name: "java" });

    await user.type(screen.getByLabelText(/título/i), "Nova postagem");
    await user.selectOptions(screen.getByLabelText(/categoria/i), "java");
    await user.type(
      screen.getByLabelText(/conteúdo/i),
      "Conteúdo #spring",
    );
    await user.click(screen.getByRole("button", { name: /postar/i }));

    await waitFor(() => {
      expect(createPostMock).toHaveBeenCalledWith({
        title: "Nova postagem",
        content: "Conteúdo #spring",
        category: "java",
      });
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("cria uma categoria inline quando o usuário preenche o nome", async () => {
    const user = userEvent.setup();
    createCategoryMock.mockResolvedValue(undefined);

    renderDialog();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    await screen.findByRole("option", { name: "java" });

    await user.click(screen.getByRole("button", { name: /nova/i }));
    await user.type(screen.getByLabelText(/nova categoria/i), "Spring");
    await user.click(screen.getByRole("button", { name: /criar/i }));

    await waitFor(() => {
      expect(createCategoryMock).toHaveBeenCalledWith("spring");
    });
  });
});

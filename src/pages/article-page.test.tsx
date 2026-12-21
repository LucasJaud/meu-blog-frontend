// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getPostBySlugMock } = vi.hoisted(() => ({
  getPostBySlugMock: vi.fn(),
}));

vi.mock("@/features/articles/services/posts-service", () => ({
  listPosts: vi.fn(),
  createPost: vi.fn(),
  getPostBySlug: getPostBySlugMock,
}));

import { ArticlePage } from "./article-page";

afterEach(cleanup);

beforeEach(() => {
  getPostBySlugMock.mockReset();
});

const post = {
  id: 7,
  slug: "meu-post",
  title: "Meu post",
  content: "Conteúdo da postagem com #java.",
  category: { id: 1, name: "java" },
  createdAt: "2026-12-17T12:00:00Z",
  updatedAt: "2026-12-17T12:00:00Z",
  draft: false,
};

function renderPage(slug = "meu-post") {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <MemoryRouter initialEntries={[`/postagens/${slug}`]}>
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route path="/postagens/:slug" element={<ArticlePage />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("ArticlePage", () => {
  it("busca e exibe a postagem pelo slug", async () => {
    getPostBySlugMock.mockResolvedValue(post);

    renderPage();

    expect(
      await screen.findByRole("heading", { name: "Meu post" }),
    ).toBeTruthy();
    expect(getPostBySlugMock).toHaveBeenCalledWith("meu-post");
    expect(screen.getAllByText(/conteúdo da postagem/i).length).toBeGreaterThan(
      0,
    );
  });

  it("exibe estado de não encontrada quando a API retorna 404", async () => {
    getPostBySlugMock.mockResolvedValue(null);

    renderPage("inexistente");

    expect(
      await screen.findByRole("heading", { name: "Postagem não encontrada" }),
    ).toBeTruthy();
  });
});

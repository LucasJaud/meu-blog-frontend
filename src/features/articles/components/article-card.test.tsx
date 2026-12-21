// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import { ArticleCard } from "./article-card";

afterEach(cleanup);

const post = {
  id: 1,
  slug: "meu-post",
  title: "Meu post",
  content: "Conteúdo com #spring.",
  category: { id: 1, name: "java" },
  createdAt: "2026-12-17T12:00:00Z",
  updatedAt: "2026-12-17T12:00:00Z",
  draft: false,
};

describe("ArticleCard", () => {
  it("aponta o link para a rota com slug", () => {
    render(
      <MemoryRouter>
        <ArticleCard post={post} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/postagens/meu-post",
    );
  });

  it("exibe a categoria", () => {
    render(
      <MemoryRouter>
        <ArticleCard post={post} />
      </MemoryRouter>,
    );

    expect(screen.getByText("java")).toBeTruthy();
    expect(screen.queryByText(/min de leitura/i)).toBeNull();
    expect(screen.queryByText("spring")).toBeNull();
    expect(screen.queryByText("Rascunho")).toBeNull();
  });

  it("exibe o selo de rascunho quando o post é um rascunho", () => {
    render(
      <MemoryRouter>
        <ArticleCard post={{ ...post, draft: true }} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Rascunho")).toBeTruthy();
  });
});

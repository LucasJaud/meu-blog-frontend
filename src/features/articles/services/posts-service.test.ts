import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({
  apiMock: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/api")>();

  return {
    ...actual,
    api: apiMock,
  };
});

import { ApiError } from "@/services/api";

import {
  createPost,
  getPostBySlug,
  listPosts,
} from "./posts-service";

const post = {
  id: 7,
  slug: "postagem",
  title: "Postagem",
  content: "Conteúdo",
  category: { id: 1, name: "java" },
  createdAt: "2026-12-17T12:00:00Z",
  updatedAt: "2026-12-17T12:00:00Z",
  draft: false,
};

function page(content: unknown[], overrides: Record<string, unknown> = {}) {
  return {
    content,
    totalElements: content.length,
    totalPages: 1,
    number: 0,
    size: 6,
    first: true,
    last: true,
    ...overrides,
  };
}

beforeEach(() => {
  apiMock.get.mockReset();
  apiMock.post.mockReset();
});

describe("listPosts", () => {
  it("monta a URL com paginação, ordenação e filtros", async () => {
    apiMock.get.mockResolvedValue(page([]));

    await listPosts({
      page: 1,
      size: 6,
      tag: " java ",
      category: "arquitetura",
    });

    expect(apiMock.get).toHaveBeenCalledWith(
      "/api/v1/posts?page=1&size=6&sort=createdAt%2Cdesc&tag=java&category=arquitetura&postType=NORMAL",
    );
  });

  it("omite filtros vazios e consulta apenas postagens publicadas por padrão", async () => {
    apiMock.get.mockResolvedValue(page([]));

    await listPosts({ page: 0, size: 6, tag: "  ", category: "" });

    expect(apiMock.get).toHaveBeenCalledWith(
      "/api/v1/posts?page=0&size=6&sort=createdAt%2Cdesc&postType=NORMAL",
    );
  });

  it("envia postType=DRAFT ao filtrar rascunhos", async () => {
    apiMock.get.mockResolvedValue(page([]));

    await listPosts({ page: 0, size: 6, postType: "DRAFT" });

    expect(apiMock.get).toHaveBeenCalledWith(
      "/api/v1/posts?page=0&size=6&sort=createdAt%2Cdesc&postType=DRAFT",
    );
  });

  it("envia postType=ALL ao consultar publicados e rascunhos", async () => {
    apiMock.get.mockResolvedValue(page([]));

    await listPosts({ page: 0, size: 6, postType: "ALL" });

    expect(apiMock.get).toHaveBeenCalledWith(
      "/api/v1/posts?page=0&size=6&sort=createdAt%2Cdesc&postType=ALL",
    );
  });
});

describe("createPost", () => {
  it("envia os dados para a API", async () => {
    apiMock.post.mockResolvedValue(post);

    await expect(
      createPost({
        title: "Postagem",
        content: "Conteúdo",
        category: "java",
      }),
    ).resolves.toEqual(post);

    expect(apiMock.post).toHaveBeenCalledWith("/api/v1/posts", {
      title: "Postagem",
      content: "Conteúdo",
      category: "java",
    });
  });
});

describe("getPostBySlug", () => {
  it("busca o post pelo slug na rota de detalhe", async () => {
    apiMock.get.mockResolvedValue(post);

    await expect(getPostBySlug("postagem")).resolves.toEqual(post);

    expect(apiMock.get).toHaveBeenCalledWith("/api/v1/posts/postagem");
  });

  it("codifica o slug na URL", async () => {
    apiMock.get.mockResolvedValue(post);

    await getPostBySlug("meu post");

    expect(apiMock.get).toHaveBeenCalledWith("/api/v1/posts/meu%20post");
  });

  it("retorna null quando a API responde 404", async () => {
    apiMock.get.mockRejectedValue(new ApiError(404, null));

    await expect(getPostBySlug("inexistente")).resolves.toBeNull();
  });

  it("propaga outros erros da API", async () => {
    apiMock.get.mockRejectedValue(new ApiError(500, null));

    await expect(getPostBySlug("postagem")).rejects.toBeInstanceOf(ApiError);
  });
});

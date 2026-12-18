// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { listCategoriesMock, createCategoryMock, deleteCategoryMock } =
  vi.hoisted(() => ({
    listCategoriesMock: vi.fn(),
    createCategoryMock: vi.fn(),
    deleteCategoryMock: vi.fn(),
  }));

vi.mock("@/features/articles/services/categories-service", () => ({
  listCategories: listCategoriesMock,
  createCategory: createCategoryMock,
  deleteCategory: deleteCategoryMock,
}));

import { ManageCategoriesDialog } from "./manage-categories-dialog";

afterEach(cleanup);

beforeEach(() => {
  listCategoriesMock.mockReset();
  createCategoryMock.mockReset();
  deleteCategoryMock.mockReset();
  listCategoriesMock.mockResolvedValue([
    { id: 2, name: "spring" },
    { id: 1, name: "java" },
  ]);
  createCategoryMock.mockResolvedValue(undefined);
  deleteCategoryMock.mockResolvedValue(undefined);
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
      <ManageCategoriesDialog />
    </QueryClientProvider>,
  );
}

describe("ManageCategoriesDialog", () => {
  it("lista as categorias ao abrir o diálogo", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(screen.getByRole("button", { name: /categorias/i }));

    expect(await screen.findByText("java")).toBeTruthy();
    expect(screen.getByText("spring")).toBeTruthy();
    expect(listCategoriesMock).toHaveBeenCalledOnce();
  });

  it("cria uma categoria normalizada para minúsculas", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(screen.getByRole("button", { name: /categorias/i }));
    await screen.findByText("java");

    await user.type(screen.getByLabelText(/nova categoria/i), "Docker");
    await user.click(screen.getByRole("button", { name: /^criar$/i }));

    await waitFor(() => {
      expect(createCategoryMock).toHaveBeenCalledWith("docker");
    });
  });

  it("solicita confirmação antes de excluir uma categoria", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(screen.getByRole("button", { name: /categorias/i }));
    await screen.findByText("java");

    await user.click(
      screen.getByRole("button", { name: "Excluir categoria java" }),
    );

    expect(deleteCategoryMock).not.toHaveBeenCalled();
    expect(screen.getByText("Excluir?")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    await waitFor(() => {
      expect(deleteCategoryMock).toHaveBeenCalledWith(1);
    });
  });
});

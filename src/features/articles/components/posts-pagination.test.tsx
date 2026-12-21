// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildPageItems } from "@/features/articles/utils/pagination";

import { PostsPagination } from "./posts-pagination";

afterEach(cleanup);

describe("buildPageItems", () => {
  it("lista todas as páginas quando são poucas", () => {
    expect(buildPageItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("preenche lacunas de apenas uma página", () => {
    expect(buildPageItems(3, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("usa reticências mantendo primeira, última e vizinhas", () => {
    expect(buildPageItems(10, 20)).toEqual([
      1,
      "ellipsis",
      9,
      10,
      11,
      "ellipsis",
      20,
    ]);
  });

  it("mostra apenas as páginas próximas quando está na primeira", () => {
    expect(buildPageItems(1, 20)).toEqual([1, 2, "ellipsis", 20]);
  });

  it("mostra apenas as páginas próximas quando está na última", () => {
    expect(buildPageItems(20, 20)).toEqual([1, "ellipsis", 19, 20]);
  });

  it("retorna apenas a página 1 quando existe uma única página", () => {
    expect(buildPageItems(1, 1)).toEqual([1]);
  });
});

function renderPagination(
  props: Partial<ComponentProps<typeof PostsPagination>> = {},
) {
  const onPageChange = vi.fn();

  render(
    <PostsPagination
      currentPage={0}
      totalPages={1}
      onPageChange={onPageChange}
      {...props}
    />,
  );

  return { onPageChange };
}

describe("PostsPagination", () => {
  it("exibe os números das páginas e marca a página atual", () => {
    renderPagination({ currentPage: 1, totalPages: 3 });

    expect(screen.getByText("Página 2 de 3")).toBeTruthy();

    const currentButton = screen.getByRole("button", { name: "Página 2" });
    expect(currentButton.getAttribute("aria-current")).toBe("page");

    expect(
      screen.getByRole("button", { name: "Página 1" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(screen.getByRole("button", { name: "Página 3" })).toBeTruthy();
  });

  it("navega ao clicar em um número de página", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination({
      currentPage: 0,
      totalPages: 3,
    });

    await user.click(screen.getByRole("button", { name: "Página 3" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("navega pelas setas de primeira, anterior, próxima e última", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination({
      currentPage: 1,
      totalPages: 4,
    });

    await user.click(screen.getByRole("button", { name: "Primeira página" }));
    expect(onPageChange).toHaveBeenLastCalledWith(0);

    await user.click(screen.getByRole("button", { name: "Página anterior" }));
    expect(onPageChange).toHaveBeenLastCalledWith(0);

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);

    await user.click(screen.getByRole("button", { name: "Última página" }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
  });

  it("desabilita as setas nos limites", () => {
    renderPagination({ currentPage: 0, totalPages: 3 });

    expect(
      screen.getByRole("button", { name: "Primeira página" }).hasAttribute(
        "disabled",
      ),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Página anterior" }).hasAttribute(
        "disabled",
      ),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Próxima página" }).hasAttribute(
        "disabled",
      ),
    ).toBe(false);
  });

  it("permite pular para uma página específica pelo input", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination({
      currentPage: 0,
      totalPages: 10,
    });

    await user.type(screen.getByLabelText("Ir para:"), "7");
    await user.click(screen.getByRole("button", { name: "Ir" }));

    expect(onPageChange).toHaveBeenCalledWith(6);
  });

  it("exibe erro e não navega quando a página informada é inválida", async () => {
    const user = userEvent.setup();
    const { onPageChange } = renderPagination({
      currentPage: 0,
      totalPages: 5,
    });

    await user.type(screen.getByLabelText("Ir para:"), "9");
    await user.click(screen.getByRole("button", { name: "Ir" }));

    expect(onPageChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain(
      "Informe uma página entre 1 e 5.",
    );
  });

  it("desabilita os controles durante o carregamento", () => {
    renderPagination({ currentPage: 1, totalPages: 3, isFetching: true });

    expect(
      screen.getByRole("button", { name: "Página 2" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Ir" }).hasAttribute("disabled"),
    ).toBe(true);
  });
});

// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { CreatePostDialog } from "./create-post-dialog";

afterEach(cleanup);

describe("CreatePostDialog", () => {
  it("abre o modal ao acionar o botão", async () => {
    const user = userEvent.setup();

    render(<CreatePostDialog />);

    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("exibe os campos do formulário e o botão de postar", async () => {
    const user = userEvent.setup();

    render(<CreatePostDialog />);

    await user.click(
      screen.getByRole("button", { name: /adicionar postagem/i }),
    );

    expect(screen.getByLabelText(/título/i)).toBeTruthy();
    expect(screen.getByLabelText(/imagem de capa/i)).toBeTruthy();
    expect(screen.getByLabelText(/conteúdo/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /postar/i })).toBeTruthy();
  });
});

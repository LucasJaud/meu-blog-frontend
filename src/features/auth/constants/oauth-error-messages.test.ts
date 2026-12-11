import { describe, expect, it } from "vitest";

import { resolveOAuthErrorMessage } from "./oauth-error-messages";

describe("resolveOAuthErrorMessage", () => {
  it("mapeia e-mail já cadastrado", () => {
    expect(resolveOAuthErrorMessage("username_already_exists")).toBe(
      "Já existe uma conta com este e-mail. Entre com seu e-mail e senha para acessar.",
    );
  });

  it("mapeia e-mail inválido para o blog", () => {
    expect(resolveOAuthErrorMessage("invalid_email")).toBe(
      "O e-mail da sua conta Google não pode ser usado neste blog. Use outro e-mail ou entre com e-mail e senha.",
    );
  });

  it("mapeia falha genérica do OAuth", () => {
    expect(resolveOAuthErrorMessage("oauth_failed")).toBe(
      "Não foi possível concluir a autenticação com o Google. Tente novamente.",
    );
  });

  it("usa mensagem genérica para código desconhecido", () => {
    expect(resolveOAuthErrorMessage("unknown_error")).toBe(
      "Não foi possível concluir a autenticação. Tente novamente.",
    );
  });

  it("usa mensagem genérica quando o código não é informado", () => {
    expect(resolveOAuthErrorMessage(null)).toBe(
      "Não foi possível concluir a autenticação. Tente novamente.",
    );
  });

  it("não confunde propriedades do protótipo com códigos válidos", () => {
    expect(resolveOAuthErrorMessage("toString")).toBe(
      "Não foi possível concluir a autenticação. Tente novamente.",
    );
  });
});

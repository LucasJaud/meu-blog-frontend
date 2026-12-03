import { describe, expect, it } from "vitest";

import { loginSchema } from "./login-schema";

describe("loginSchema", () => {
  it("aceita e-mail e senha válidos", () => {
    const result = loginSchema.safeParse({
      email: "lucas@example.com",
      password: "senha-segura",
    });

    expect(result.success).toBe(true);
  });

  it("normaliza o e-mail removendo espaços", () => {
    const result = loginSchema.safeParse({
      email: "  lucas@example.com  ",
      password: "senha-segura",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.email).toBe("lucas@example.com");
    }
  });

  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({
      email: "email-invalido",
      password: "senha-segura",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Informe um e-mail válido.",
      );
    }
  });

  it("rejeita e-mail e senha vazios", () => {
    const result = loginSchema.safeParse({
      email: "",
      password: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([
        "Informe seu e-mail.",
        "Informe sua senha.",
      ]);
    }
  });
});

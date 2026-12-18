import { describe, expect, it } from "vitest";

import { registerSchema } from "./register-schema";

describe("registerSchema", () => {
  it("aceita dados válidos", () => {
    const result = registerSchema.safeParse({
      name: "Lucas",
      email: "lucas@example.com",
      password: "senha-segura",
      confirmPassword: "senha-segura",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita senhas diferentes", () => {
    const result = registerSchema.safeParse({
      name: "Lucas",
      email: "lucas@example.com",
      password: "senha-segura",
      confirmPassword: "outra-senha",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("As senhas não coincidem.");
    }
  });

  it("rejeita senha curta", () => {
    const result = registerSchema.safeParse({
      name: "Lucas",
      email: "lucas@example.com",
      password: "curta",
      confirmPassword: "curta",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "A senha deve ter pelo menos 8 caracteres.",
      );
    }
  });

  it("rejeita e-mail inválido", () => {
    const result = registerSchema.safeParse({
      name: "Lucas",
      email: "email-invalido",
      password: "senha-segura",
      confirmPassword: "senha-segura",
    });

    expect(result.success).toBe(false);
  });
});

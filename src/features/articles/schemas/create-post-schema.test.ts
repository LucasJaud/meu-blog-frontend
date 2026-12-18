import { describe, expect, it } from "vitest";

import { createPostSchema } from "./create-post-schema";

describe("createPostSchema", () => {
  it("aceita dados válidos e remove espaços extras", () => {
    const result = createPostSchema.safeParse({
      title: "  Meu título  ",
      content: "  Conteúdo da postagem  ",
      category: "java",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toEqual({
        title: "Meu título",
        content: "Conteúdo da postagem",
        category: "java",
      });
    }
  });

  it("rejeita campos vazios", () => {
    const result = createPostSchema.safeParse({
      title: "",
      content: "",
      category: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([
        "Informe o título.",
        "Informe o conteúdo.",
        "Selecione uma categoria.",
      ]);
    }
  });

  it("rejeita título e conteúdo acima do limite", () => {
    const result = createPostSchema.safeParse({
      title: "a".repeat(156),
      content: "a".repeat(5001),
      category: "java",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual([
        "O título deve ter no máximo 155 caracteres.",
        "O conteúdo deve ter no máximo 5000 caracteres.",
      ]);
    }
  });
});

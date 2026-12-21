import { describe, expect, it } from "vitest";

import { deriveExcerpt, formatPublishedAt } from "./article-format";

describe("deriveExcerpt", () => {
  it("remove marcação markdown e limita o resumo", () => {
    const content = "## Título\n\nUm texto **importante** com `código`.";

    expect(deriveExcerpt(content, 30)).toBe("Título Um texto importante com…");
  });

  it("mantém textos curtos sem reticências", () => {
    expect(deriveExcerpt("Texto curto", 40)).toBe("Texto curto");
  });
});

describe("formatPublishedAt", () => {
  it("formata uma data ISO em pt-BR", () => {
    expect(formatPublishedAt("2026-11-27T12:00:00Z")).toContain("2026");
    expect(formatPublishedAt("2026-11-27T12:00:00Z")).toContain("nov");
  });

  it("mantém o valor original quando a data é inválida", () => {
    expect(formatPublishedAt("data-invalida")).toBe("data-invalida");
  });
});

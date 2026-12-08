import { describe, expect, it } from "vitest";

import {
  createUserFromAccessToken,
  decodeAccessToken,
} from "./jwt";

function encodeBase64Url(value: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function createToken(claims: object): string {
  return `${encodeBase64Url({ alg: "HS256", typ: "JWT" })}.${encodeBase64Url(
    claims,
  )}.signature`;
}

describe("decodeAccessToken", () => {
  it("decodifica o payload do token", () => {
    const claims = decodeAccessToken(
      createToken({ sub: "lucas@dev.blog", role: "OWNER", exp: 123 }),
    );

    expect(claims).toEqual({
      sub: "lucas@dev.blog",
      role: "OWNER",
      exp: 123,
    });
  });

  it("retorna null para token malformado", () => {
    expect(decodeAccessToken("token-sem-payload")).toBeNull();
    expect(decodeAccessToken("a.bm90LXVtLWpzb24.c")).toBeNull();
  });
});

describe("createUserFromAccessToken", () => {
  it("mapeia os claims para o usuário da sessão", () => {
    const user = createUserFromAccessToken(
      createToken({ sub: "lucas@dev.blog", role: "ADMIN" }),
    );

    expect(user).toEqual({
      id: "lucas@dev.blog",
      name: "lucas@dev.blog",
      email: "lucas@dev.blog",
      role: "admin",
    });
  });

  it("usa o claim name quando presente", () => {
    const user = createUserFromAccessToken(
      createToken({
        sub: "lucas@dev.blog",
        name: "Lucas Pedro",
        role: "OWNER",
      }),
    );

    expect(user?.name).toBe("Lucas Pedro");
    expect(user?.email).toBe("lucas@dev.blog");
  });

  it("usa o subject quando o claim name está vazio", () => {
    const user = createUserFromAccessToken(
      createToken({
        sub: "lucas@dev.blog",
        name: "   ",
        role: "OWNER",
      }),
    );

    expect(user?.name).toBe("lucas@dev.blog");
  });

  it("aceita papéis em minúsculas", () => {
    const user = createUserFromAccessToken(
      createToken({ sub: "lucas@dev.blog", role: "owner" }),
    );

    expect(user?.role).toBe("owner");
  });

  it("usa visitor como papel padrão", () => {
    const user = createUserFromAccessToken(
      createToken({ sub: "lucas@dev.blog" }),
    );

    expect(user?.role).toBe("visitor");
  });

  it("preserva caracteres UTF-8", () => {
    const user = createUserFromAccessToken(
      createToken({ sub: "josé@dev.blog", role: "VISITOR" }),
    );

    expect(user?.email).toBe("josé@dev.blog");
  });

  it("retorna null quando o token não tem subject", () => {
    expect(
      createUserFromAccessToken(createToken({ role: "OWNER" })),
    ).toBeNull();
  });
});

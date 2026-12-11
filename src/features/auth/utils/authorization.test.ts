import { describe, expect, it } from "vitest";

import type { AuthUser } from "@/features/auth/types/auth";

import { isOwner } from "./authorization";

const baseUser: AuthUser = {
  id: "user-1",
  name: "Lucas Pedro",
  email: "lucas@dev.blog",
  role: "owner",
};

describe("isOwner", () => {
  it("autoriza o owner", () => {
    expect(isOwner(baseUser)).toBe(true);
  });

  it("bloqueia o admin", () => {
    expect(isOwner({ ...baseUser, role: "admin" })).toBe(false);
  });

  it("bloqueia o visitante", () => {
    expect(isOwner({ ...baseUser, role: "visitor" })).toBe(false);
  });

  it("bloqueia usuário não autenticado", () => {
    expect(isOwner(null)).toBe(false);
  });
});

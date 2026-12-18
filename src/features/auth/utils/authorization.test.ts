import { describe, expect, it } from "vitest";

import type { AuthUser } from "@/features/auth/types/auth";

import { canManagePosts } from "./authorization";

const baseUser: AuthUser = {
  id: "user-1",
  name: "Lucas Pedro",
  email: "lucas@dev.blog",
  role: "owner",
};

describe("canManagePosts", () => {
  it("autoriza o owner", () => {
    expect(canManagePosts(baseUser)).toBe(true);
  });

  it("autoriza o admin", () => {
    expect(canManagePosts({ ...baseUser, role: "admin" })).toBe(true);
  });

  it("bloqueia o visitante", () => {
    expect(canManagePosts({ ...baseUser, role: "visitor" })).toBe(false);
  });

  it("bloqueia usuário não autenticado", () => {
    expect(canManagePosts(null)).toBe(false);
  });
});

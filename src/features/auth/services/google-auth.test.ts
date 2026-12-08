import { describe, expect, it, vi } from "vitest";

const { envState } = vi.hoisted(() => ({
  envState: { apiUrl: "http://localhost:8080" },
}));

vi.mock("@/app/env", () => ({ env: envState }));

import { getGoogleLoginUrl } from "./google-auth";

describe("getGoogleLoginUrl", () => {
  it("monta a URL de autorização a partir da API", () => {
    envState.apiUrl = "http://localhost:8080/";

    expect(getGoogleLoginUrl()).toBe(
      "http://localhost:8080/oauth2/authorization/google",
    );
  });

  it("retorna null quando a API não está configurada", () => {
    envState.apiUrl = "";

    expect(getGoogleLoginUrl()).toBeNull();
  });
});

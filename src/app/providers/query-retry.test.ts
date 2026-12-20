import { describe, expect, it } from "vitest";

import { ApiError } from "@/services/http";

import { shouldRetryQuery } from "./query-retry";

describe("shouldRetryQuery", () => {
  it("não repete erros de cliente, incluindo 429", () => {
    expect(shouldRetryQuery(0, new ApiError(429, {}))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError(401, {}))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError(403, {}))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError(404, {}))).toBe(false);
  });

  it("repete uma vez falhas transitórias", () => {
    expect(shouldRetryQuery(0, new Error("offline"))).toBe(true);
    expect(shouldRetryQuery(0, new ApiError(503, {}))).toBe(true);
    expect(shouldRetryQuery(1, new Error("offline"))).toBe(false);
    expect(shouldRetryQuery(1, new ApiError(503, {}))).toBe(false);
  });
});

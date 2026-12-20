// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/services/http";

import {
  getRetryAfterSeconds,
  isRateLimitError,
  useRateLimitCooldown,
} from "./use-rate-limit-cooldown";

afterEach(() => {
  vi.useRealTimers();
});

describe("useRateLimitCooldown", () => {
  it("identifica erros 429 e lê o Retry-After", () => {
    const error = new ApiError(429, {}, 12);

    expect(isRateLimitError(error)).toBe(true);
    expect(getRetryAfterSeconds(error)).toBe(12);
    expect(isRateLimitError(new ApiError(400, {}))).toBe(false);
    expect(getRetryAfterSeconds(new AuthErrorStub(429, null))).toBe(60);
  });

  it("inicia o cooldown pelo Retry-After e libera ao final", () => {
    vi.useFakeTimers();

    const { result } = renderHook(() => useRateLimitCooldown());

    expect(result.current.isCoolingDown).toBe(false);

    act(() => {
      result.current.startCooldown(new ApiError(429, {}, 2));
    });

    expect(result.current.isCoolingDown).toBe(true);
    expect(result.current.remainingSeconds).toBe(2);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.remainingSeconds).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.isCoolingDown).toBe(false);
    expect(result.current.remainingSeconds).toBe(0);
  });

  it("ignora erros que não sejam 429", () => {
    const { result } = renderHook(() => useRateLimitCooldown());

    let handled = true;

    act(() => {
      handled = result.current.startCooldown(new ApiError(400, {}));
    });

    expect(handled).toBe(false);
    expect(result.current.isCoolingDown).toBe(false);
  });
});

class AuthErrorStub {
  readonly status: number;
  readonly retryAfterSeconds: number | null;

  constructor(status: number, retryAfterSeconds: number | null) {
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

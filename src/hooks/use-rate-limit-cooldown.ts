import { useCallback, useEffect, useState } from "react";

const DEFAULT_COOLDOWN_SECONDS = 60;
const TICK_INTERVAL_MS = 250;

interface RateLimitLikeError {
  status?: unknown;
  retryAfterSeconds?: unknown;
}

export function isRateLimitError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (error as RateLimitLikeError).status === 429;
}

export function getRetryAfterSeconds(error: unknown): number {
  if (typeof error !== "object" || error === null) {
    return DEFAULT_COOLDOWN_SECONDS;
  }

  const value = (error as RateLimitLikeError).retryAfterSeconds;

  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.ceil(value);
  }

  return DEFAULT_COOLDOWN_SECONDS;
}

/**
 * Controla o bloqueio temporário de uma ação após a API responder `429`.
 * Usa o `Retry-After` recebido (em segundos) e cai em um padrão quando o
 * header não está disponível.
 */
export function useRateLimitCooldown() {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (deadline === null) {
      return;
    }

    const update = () => {
      const secondsLeft = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000),
      );

      setRemainingSeconds(secondsLeft);

      if (secondsLeft === 0) {
        setDeadline(null);
      }
    };

    update();
    const intervalId = window.setInterval(update, TICK_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [deadline]);

  const startCooldown = useCallback((error: unknown): boolean => {
    if (!isRateLimitError(error)) {
      return false;
    }

    const seconds = getRetryAfterSeconds(error);

    setRemainingSeconds(seconds);
    setDeadline(Date.now() + seconds * 1000);

    return true;
  }, []);

  return {
    remainingSeconds: deadline === null ? 0 : remainingSeconds,
    isCoolingDown: deadline !== null,
    startCooldown,
  };
}

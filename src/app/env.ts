function readBoolean(value: string | undefined): boolean {
  return value === "true" || value === "1";
}

export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? "",
  isMockEnabled: readBoolean(import.meta.env.VITE_ENABLE_MOCK),
} as const;

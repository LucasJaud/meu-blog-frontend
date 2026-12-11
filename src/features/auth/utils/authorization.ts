import type { AuthUser } from "@/features/auth/types/auth";

export function isOwner(user: AuthUser | null): boolean {
  return user?.role === "owner";
}

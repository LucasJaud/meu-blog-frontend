import type { AuthUser } from "@/features/auth/types/auth";

const POST_MANAGER_ROLES = new Set(["owner", "admin"]);

export function canManagePosts(user: AuthUser | null): boolean {
  return user !== null && POST_MANAGER_ROLES.has(user.role);
}

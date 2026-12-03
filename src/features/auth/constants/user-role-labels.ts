import type { UserRole } from "@/features/auth/types/auth";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  owner: "Owner",
  visitor: "Visitante",
};

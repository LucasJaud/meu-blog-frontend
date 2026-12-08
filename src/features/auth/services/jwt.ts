import type { AuthUser, UserRole } from "@/features/auth/types/auth";

const ROLE_BY_CLAIM: Record<string, UserRole> = {
  ADMIN: "admin",
  OWNER: "owner",
  VISITOR: "visitor",
};

export interface AccessTokenClaims {
  sub?: string;
  name?: string;
  role?: string;
  exp?: number;
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new TextDecoder().decode(bytes);
}

/**
 * Lê os claims do access token apenas para montar o estado da sessão na
 * interface. A validação da assinatura e a autorização definitiva são
 * responsabilidades do back-end.
 */
export function decodeAccessToken(
  token: string,
): AccessTokenClaims | null {
  const [, payload] = token.split(".");

  if (!payload) {
    return null;
  }

  try {
    const claims = JSON.parse(decodeBase64Url(payload)) as unknown;

    if (typeof claims !== "object" || claims === null) {
      return null;
    }

    return claims as AccessTokenClaims;
  } catch {
    return null;
  }
}

export function createUserFromAccessToken(
  token: string,
): AuthUser | null {
  const claims = decodeAccessToken(token);

  if (!claims?.sub) {
    return null;
  }

  const role = ROLE_BY_CLAIM[claims.role?.toUpperCase() ?? ""] ?? "visitor";
  const name = claims.name?.trim();

  return {
    id: claims.sub,
    name: name || claims.sub,
    email: claims.sub,
    role,
  };
}

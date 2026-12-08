import { env } from "@/app/env";

/**
 * O login com Google é iniciado pelo back-end (Spring Security OAuth2), que
 * redireciona o usuário de volta para `/oauth/callback#token=<jwt>`.
 */
export function getGoogleLoginUrl(): string | null {
  const apiUrl = env.apiUrl.replace(/\/+$/, "");

  if (!apiUrl) {
    return null;
  }

  return `${apiUrl}/oauth2/authorization/google`;
}

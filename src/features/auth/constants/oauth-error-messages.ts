const OAUTH_ERROR_MESSAGES = {
  username_already_exists:
    "Já existe uma conta com este e-mail. Entre com seu e-mail e senha para acessar.",
  oauth_failed:
    "Não foi possível concluir a autenticação com o Google. Tente novamente.",
} as const;

type OAuthErrorCode = keyof typeof OAUTH_ERROR_MESSAGES;

function isOAuthErrorCode(code: string): code is OAuthErrorCode {
  return Object.hasOwn(OAUTH_ERROR_MESSAGES, code);
}

export function resolveOAuthErrorMessage(code: string | null): string {
  if (code && isOAuthErrorCode(code)) {
    return OAUTH_ERROR_MESSAGES[code];
  }

  return "Não foi possível concluir a autenticação. Tente novamente.";
}

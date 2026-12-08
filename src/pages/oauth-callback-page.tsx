import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { OAuthErrorCard } from "@/features/auth/components/oauth-error-card";
import { resolveOAuthErrorMessage } from "@/features/auth/constants/oauth-error-messages";
import { useAuth } from "@/features/auth/context/auth-context";
import { createUserFromAccessToken } from "@/features/auth/services/jwt";

function readTokenFromHash(): string | null {
  const hash = window.location.hash.replace(/^#/, "");

  if (!hash) {
    return null;
  }

  return new URLSearchParams(hash).get("token");
}

function readErrorFromSearch(): string | null {
  return new URLSearchParams(window.location.search).get("error");
}

function resolveInitialError(
  token: string | null,
  errorCode: string | null,
): string | null {
  if (errorCode) {
    return resolveOAuthErrorMessage(errorCode);
  }

  if (!token) {
    return resolveOAuthErrorMessage(null);
  }

  if (!createUserFromAccessToken(token)) {
    return "Token de acesso inválido.";
  }

  return null;
}

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [token] = useState(readTokenFromHash);
  const [errorCode] = useState(readErrorFromSearch);
  const [error] = useState(() => resolveInitialError(token, errorCode));
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) {
      return;
    }

    handled.current = true;

    // Remove o token ou o código de erro da URL e do histórico.
    window.history.replaceState(null, "", window.location.pathname);

    if (error || !token) {
      return;
    }

    loginWithToken(token);
    navigate("/", { replace: true });
  }, [token, error, loginWithToken, navigate]);

  if (error) {
    return <OAuthErrorCard message={error} />;
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-16 text-center">
      <p role="status" className="text-sm text-muted-foreground">
        Concluindo login com Google...
      </p>
    </div>
  );
}

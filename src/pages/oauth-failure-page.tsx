import { useSearchParams } from "react-router-dom";

import { OAuthErrorCard } from "@/features/auth/components/oauth-error-card";
import { resolveOAuthErrorMessage } from "@/features/auth/constants/oauth-error-messages";

export function OAuthFailurePage() {
  const [searchParams] = useSearchParams();
  const message = resolveOAuthErrorMessage(searchParams.get("reason"));

  return <OAuthErrorCard message={message} />;
}

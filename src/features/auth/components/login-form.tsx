import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleIcon } from "@/features/auth/components/google-icon";
import { MockAccountsHint } from "@/features/auth/components/mock-accounts-hint";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  loginSchema,
  type LoginFormData,
} from "@/features/auth/schemas/login-schema";
import { getGoogleLoginUrl } from "@/features/auth/services/google-auth";
import { MOCK_PASSWORD } from "@/features/auth/services/mock-auth";
import { useRateLimitCooldown } from "@/hooks/use-rate-limit-cooldown";

export function LoginForm() {
  const navigate = useNavigate();
  const { login, isMockEnabled } = useAuth();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { isCoolingDown, remainingSeconds, startCooldown } =
    useRateLimitCooldown();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleLogin(credentials: LoginFormData) {
    if (isCoolingDown) {
      return;
    }

    setFormError(null);

    try {
      await login(credentials);
      navigate("/", { replace: true });
    } catch (error) {
      startCooldown(error);
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível entrar. Tente novamente.",
      );
    }
  }

  function handleSelectMockAccount(email: string) {
    setValue("email", email, { shouldValidate: true });
    setValue("password", MOCK_PASSWORD, { shouldValidate: true });
    setFormError(null);
  }

  function handleGoogleLogin() {
    setFormError(null);

    const googleLoginUrl = getGoogleLoginUrl();

    if (!googleLoginUrl) {
      setFormError(
        "A URL da API não está configurada. Verifique VITE_API_URL.",
      );
      return;
    }

    window.location.assign(googleLoginUrl);
  }

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(handleLogin)}
      noValidate
    >
      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleLogin}
        className="h-10 w-full gap-2 rounded-md text-sm"
      >
        <GoogleIcon className="size-4" />
        Continuar com Google
      </Button>

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">ou</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="login-email"
          className="text-sm font-medium text-foreground"
        >
          E-mail
        </label>

        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          placeholder="voce@exemplo.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={
            errors.email ? "login-email-error" : undefined
          }
          className="h-10 rounded-md text-sm"
          {...register("email")}
        />

        {errors.email ? (
          <p
            id="login-email-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="login-password"
          className="text-sm font-medium text-foreground"
        >
          Senha
        </label>

        <div className="relative">
          <Input
            id="login-password"
            type={isPasswordVisible ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Digite sua senha"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            className="h-10 rounded-md pr-10 text-sm"
            {...register("password")}
          />

          <button
            type="button"
            onClick={() =>
              setIsPasswordVisible((isVisible) => !isVisible)
            }
            aria-label={
              isPasswordVisible ? "Ocultar senha" : "Mostrar senha"
            }
            title={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
            className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isPasswordVisible ? (
              <EyeOff size={16} aria-hidden="true" />
            ) : (
              <Eye size={16} aria-hidden="true" />
            )}
          </button>
        </div>

        {errors.password ? (
          <p
            id="login-password-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {formError}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={isSubmitting || isCoolingDown}
        className="h-10 w-full rounded-md text-sm"
      >
        {isSubmitting
          ? "Entrando..."
          : isCoolingDown
            ? `Aguarde ${remainingSeconds}s`
            : "Entrar"}
      </Button>

      {isMockEnabled ? (
        <MockAccountsHint onSelect={handleSelectMockAccount} />
      ) : null}
    </form>
  );
}

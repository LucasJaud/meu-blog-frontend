import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  registerSchema,
  type RegisterFormData,
} from "@/features/auth/schemas/register-schema";
import { authService } from "@/features/auth/services/auth-service";
import { useRateLimitCooldown } from "@/hooks/use-rate-limit-cooldown";

export function RegisterForm() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const { isCoolingDown, remainingSeconds, startCooldown } =
    useRateLimitCooldown();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function handleRegister(values: RegisterFormData) {
    if (isCoolingDown) {
      return;
    }

    setFormError(null);

    try {
      await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      await login({ email: values.email, password: values.password });
      navigate("/", { replace: true });
    } catch (error) {
      startCooldown(error);
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir o cadastro.",
      );
    }
  }

  return (
    <form
      className="space-y-5"
      onSubmit={handleSubmit(handleRegister)}
      noValidate
    >
      <div className="space-y-2">
        <label
          htmlFor="register-name"
          className="text-sm font-medium text-foreground"
        >
          Nome
        </label>

        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          required
          maxLength={60}
          placeholder="Seu nome"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={
            errors.name ? "register-name-error" : undefined
          }
          className="h-10 rounded-md text-sm"
          {...register("name")}
        />

        {errors.name ? (
          <p
            id="register-name-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="register-email"
          className="text-sm font-medium text-foreground"
        >
          E-mail
        </label>

        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          maxLength={155}
          placeholder="voce@exemplo.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={
            errors.email ? "register-email-error" : undefined
          }
          className="h-10 rounded-md text-sm"
          {...register("email")}
        />

        {errors.email ? (
          <p
            id="register-email-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="register-password"
          className="text-sm font-medium text-foreground"
        >
          Senha
        </label>

        <Input
          id="register-password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={72}
          placeholder="Pelo menos 8 caracteres"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={
            errors.password ? "register-password-error" : undefined
          }
          className="h-10 rounded-md text-sm"
          {...register("password")}
        />

        {errors.password ? (
          <p
            id="register-password-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="register-confirm-password"
          className="text-sm font-medium text-foreground"
        >
          Confirmar senha
        </label>

        <Input
          id="register-confirm-password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={72}
          placeholder="Digite a senha novamente"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={
            errors.confirmPassword
              ? "register-confirm-password-error"
              : undefined
          }
          className="h-10 rounded-md text-sm"
          {...register("confirmPassword")}
        />

        {errors.confirmPassword ? (
          <p
            id="register-confirm-password-error"
            role="alert"
            className="text-xs text-destructive"
          >
            {errors.confirmPassword.message}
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
          ? "Criando conta..."
          : isCoolingDown
            ? `Aguarde ${remainingSeconds}s`
            : "Criar conta"}
      </Button>
    </form>
  );
}

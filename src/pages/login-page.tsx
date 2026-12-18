import { Link, Navigate } from "react-router-dom";

import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";
import { useAuth } from "@/features/auth/context/auth-context";

export function LoginPage() {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="mx-auto w-full max-w-md py-16 text-center">
        <p role="status" className="text-sm text-muted-foreground">
          Carregando sessão...
        </p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="rounded-lg border border-border bg-card shadow-sm ring-0">
        <CardHeader className="gap-2 px-6">
          <p className="font-mono text-xs text-primary">
            {"// autenticação"}
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Acesse sua conta
          </h1>

          <p className="text-sm text-muted-foreground">
            Entre para gerenciar postagens e acompanhar o blog.
          </p>
        </CardHeader>

        <CardContent className="px-6">
          <LoginForm />
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Não tem uma conta?{" "}
        <Link
          to="/cadastro"
          className="text-link underline-offset-4 hover:underline"
        >
          Criar conta
        </Link>
      </p>

      <p className="mt-2 text-center text-sm text-muted-foreground">
        <Link
          to="/"
          className="text-link underline-offset-4 hover:underline"
        >
          Voltar para a página inicial
        </Link>
      </p>
    </div>
  );
}

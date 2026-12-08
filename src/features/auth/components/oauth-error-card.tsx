import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

interface OAuthErrorCardProps {
  message: string;
}

export function OAuthErrorCard({ message }: OAuthErrorCardProps) {
  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="rounded-lg border border-border bg-card shadow-sm ring-0">
        <CardHeader className="gap-2 px-6">
          <p className="font-mono text-xs text-primary">
            {"// autenticação"}
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Não foi possível entrar
          </h1>

          <p className="text-sm text-muted-foreground">
            O login com Google não foi concluído.
          </p>
        </CardHeader>

        <CardContent className="px-6">
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {message}
          </p>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link
          to="/login"
          className="text-link underline-offset-4 hover:underline"
        >
          Voltar para o login
        </Link>
      </p>
    </div>
  );
}

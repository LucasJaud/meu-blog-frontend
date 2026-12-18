import { Button } from "@/components/ui/button";

interface PostsErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function PostsError({
  message = "Não foi possível carregar as postagens.",
  onRetry,
}: PostsErrorProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 p-5"
    >
      <p className="text-sm text-destructive">{message}</p>

      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-3"
        >
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}

interface PostsEmptyProps {
  title?: string;
  description?: string;
}

export function PostsEmpty({
  title = "Nenhuma postagem encontrada.",
  description = "Assim que uma nova postagem for publicada, ela aparecerá aqui.",
}: PostsEmptyProps) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center">
      <p className="font-medium text-foreground">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

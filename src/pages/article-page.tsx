import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Link, useParams } from "react-router-dom";
import remarkGfm from "remark-gfm";

import { PostsError } from "@/features/articles/components/posts-feedback";
import { usePost } from "@/features/articles/hooks/use-post";
import {
  estimateReadingTime,
  formatPublishedAt,
} from "@/features/articles/utils/article-format";
import { getErrorMessage } from "@/services/http";

function PostNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-lg border border-dashed border-border bg-card p-8 text-center">
      <p className="font-mono text-xs text-primary">{"// 404"}</p>

      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        Postagem não encontrada
      </h1>

      <p className="mt-2 text-sm text-muted-foreground">
        A postagem que você procura não existe ou foi removida.
      </p>

      <Link
        to="/postagens"
        className="mt-6 inline-flex items-center gap-1.5 text-sm text-link underline-offset-4 hover:underline"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Voltar para postagens
      </Link>
    </div>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const postSlug = slug?.trim() ? slug.trim() : null;

  const { data: post, isPending, isError, error, refetch } = usePost(postSlug);

  if (postSlug === null) {
    return <PostNotFound />;
  }

  if (isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-3xl space-y-4"
      >
        <div className="h-4 w-32 animate-pulse rounded-sm bg-muted" />
        <div className="h-10 w-4/5 animate-pulse rounded-sm bg-muted" />
        <div className="h-4 w-48 animate-pulse rounded-sm bg-muted" />
        <div className="h-64 w-full animate-pulse rounded-lg bg-muted" />
        <span className="sr-only">Carregando postagem...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl">
        <PostsError
          message={getErrorMessage(
            error,
            "Não foi possível carregar a postagem.",
          )}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!post) {
    return <PostNotFound />;
  }

  return (
    <article className="mx-auto max-w-3xl">
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-xs text-primary">
            {`// ${post.category.name}`}
          </p>

          {post.draft ? (
            <span className="rounded-full border border-warning/40 bg-warning/10 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-wide text-warning uppercase">
              Rascunho
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={14} aria-hidden="true" />
            {formatPublishedAt(post.createdAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} aria-hidden="true" />
            {estimateReadingTime(post.content)} min de leitura
          </span>
        </div>

      </header>

      <div className="article-content mt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {post.content}
        </ReactMarkdown>
      </div>

      <footer className="mt-10 border-t border-border pt-6">
        <Link
          to="/postagens"
          className="inline-flex items-center gap-1.5 text-sm text-link underline-offset-4 hover:underline"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Voltar para postagens
        </Link>
      </footer>
    </article>
  );
}

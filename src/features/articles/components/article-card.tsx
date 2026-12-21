import {
  ArrowUpRight,
  CalendarDays,
  Clock,
} from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

import type { Post } from "@/features/articles/types/post";
import {
  deriveExcerpt,
  estimateReadingTime,
  formatPublishedAt,
} from "@/features/articles/utils/article-format";

interface ArticleCardProps {
  post: Post;
  featured?: boolean;
}

export function ArticleCard({ post, featured = false }: ArticleCardProps) {
  const excerpt = deriveExcerpt(post.content);
  const readingTime = estimateReadingTime(post.content);

  return (
    <Link
      to={`/postagens/${post.slug}`}
      className={cn(
        "group flex flex-col rounded-lg border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        featured && "border-primary/30 p-6 sm:p-8",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-wide text-primary uppercase">
          {post.category.name}
        </span>

        {post.draft ? (
          <span className="rounded-full border border-warning/40 bg-warning/10 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-wide text-warning uppercase">
            Rascunho
          </span>
        ) : null}
      </div>

      <h3
        className={cn(
          "mt-4 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary",
          featured ? "text-2xl sm:text-3xl" : "text-lg",
        )}
      >
        {post.title}
      </h3>

      <p
        className={cn(
          "mt-2 text-sm leading-relaxed text-muted-foreground",
          featured && "max-w-2xl sm:text-base",
        )}
      >
        {excerpt || "Sem resumo disponível."}
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={14} aria-hidden="true" />
            {formatPublishedAt(post.createdAt)}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} aria-hidden="true" />
            {readingTime} min de leitura
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-mono text-xs text-primary">
          Ler postagem
          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

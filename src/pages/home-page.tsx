import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { ArticleCard } from "@/features/articles/components/article-card";
import { ArticleCardSkeleton } from "@/features/articles/components/article-card-skeleton";
import {
  PostsEmpty,
  PostsError,
} from "@/features/articles/components/posts-feedback";
import { usePosts } from "@/features/articles/hooks/use-posts";
import { Hero } from "@/features/home/components/hero";
import { NowSection } from "@/features/home/components/now-section";
import { SectionHeading } from "@/features/home/components/section-heading";
import { getErrorMessage } from "@/services/http";

export function HomePage() {
  const { data, isPending, isError, error, refetch } = usePosts({
    page: 0,
    size: 4,
  });

  const posts = data?.content ?? [];
  const [featured, ...recent] = posts;

  return (
    <div className="space-y-20">
      <Hero />

      <NowSection />

      {isPending ? (
        <>
          <section aria-labelledby="featured-article-title">
            <SectionHeading
              id="featured-article-title"
              label="// destaque"
              title="Postagem em destaque"
            />

            <div className="mt-6">
              <ArticleCardSkeleton featured />
            </div>
          </section>

          <section aria-labelledby="recent-articles-title">
            <SectionHeading
              id="recent-articles-title"
              label="// recentes"
              title="Postagens recentes"
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ArticleCardSkeleton />
              <ArticleCardSkeleton />
              <ArticleCardSkeleton />
            </div>
          </section>
        </>
      ) : isError ? (
        <PostsError
          message={getErrorMessage(
            error,
            "Não foi possível carregar as postagens.",
          )}
          onRetry={() => void refetch()}
        />
      ) : !featured ? (
        <PostsEmpty />
      ) : (
        <>
          <section aria-labelledby="featured-article-title">
            <SectionHeading
              id="featured-article-title"
              label="// destaque"
              title="Postagem em destaque"
            />

            <div className="mt-6">
              <ArticleCard post={featured} featured />
            </div>
          </section>

          {recent.length > 0 ? (
            <section aria-labelledby="recent-articles-title">
              <SectionHeading
                id="recent-articles-title"
                label="// recentes"
                title="Postagens recentes"
                action={
                  <Link
                    to="/postagens"
                    className="inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Ver todos
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                }
              />

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recent.map((post) => (
                  <ArticleCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}

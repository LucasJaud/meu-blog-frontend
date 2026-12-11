import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { ArticleCard } from "@/features/articles/components/article-card";
import {
  featuredArticle,
  recentArticles,
} from "@/features/articles/data/mock-articles";
import { Hero } from "@/features/home/components/hero";
import { NowSection } from "@/features/home/components/now-section";
import { SectionHeading } from "@/features/home/components/section-heading";

export function HomePage() {
  return (
    <div className="space-y-20">
      <Hero />

      <NowSection />

      <section aria-labelledby="featured-article-title">
        <SectionHeading
          id="featured-article-title"
          label="// destaque"
          title="Postagem em destaque"
        />

        <div className="mt-6">
          <ArticleCard article={featuredArticle} featured />
        </div>
      </section>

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
          {recentArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}

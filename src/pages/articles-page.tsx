import { Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArticleCard } from "@/features/articles/components/article-card";
import { ArticleCardSkeleton } from "@/features/articles/components/article-card-skeleton";
import { CreatePostDialog } from "@/features/articles/components/create-post-dialog";
import { ManageCategoriesDialog } from "@/features/articles/components/manage-categories-dialog";
import {
  PostsEmpty,
  PostsError,
} from "@/features/articles/components/posts-feedback";
import { useCategories } from "@/features/articles/hooks/use-categories";
import { usePosts } from "@/features/articles/hooks/use-posts";
import { useAuth } from "@/features/auth/context/auth-context";
import { canManagePosts } from "@/features/auth/utils/authorization";
import { getErrorMessage } from "@/services/http";

const PAGE_SIZE = 6;

export function ArticlesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [tagInput, setTagInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [appliedTag, setAppliedTag] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");

  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];

  const { data, isPending, isError, error, isFetching, refetch } = usePosts({
    page,
    size: PAGE_SIZE,
    tag: appliedTag || undefined,
    category: appliedCategory || undefined,
  });

  const posts = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const currentPage = data?.number ?? page;
  const hasFilters = appliedTag !== "" || appliedCategory !== "";
  const canManage = canManagePosts(user);

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setAppliedTag(tagInput.trim());
    setAppliedCategory(categoryInput.trim());
  }

  function handleClearFilters() {
    setTagInput("");
    setCategoryInput("");
    setAppliedTag("");
    setAppliedCategory("");
    setPage(0);
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-primary">{"// postagens"}</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Postagens
          </h1>
        </div>

        {canManage ? (
          <div className="flex flex-wrap gap-2">
            <ManageCategoriesDialog />
            <CreatePostDialog />
          </div>
        ) : null}
      </header>

      <form
        className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-end"
        onSubmit={handleFilterSubmit}
        aria-label="Filtrar postagens"
      >
        <div className="space-y-1.5 sm:flex-1">
          <label
            htmlFor="filter-tag"
            className="text-xs font-medium text-foreground"
          >
            Tag
          </label>

          <Input
            id="filter-tag"
            type="text"
            value={tagInput}
            onChange={(event) => setTagInput(event.target.value)}
            placeholder="ex.: java"
            className="h-9 rounded-md text-sm"
          />
        </div>

        <div className="space-y-1.5 sm:flex-1">
          <label
            htmlFor="filter-category"
            className="text-xs font-medium text-foreground"
          >
            Categoria
          </label>

          <select
            id="filter-category"
            value={categoryInput}
            onChange={(event) => setCategoryInput(event.target.value)}
            disabled={categoriesQuery.isPending}
            className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">
              {categoriesQuery.isPending
                ? "Carregando categorias..."
                : "Todas as categorias"}
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>

          {categoriesQuery.isError ? (
            <p role="alert" className="text-xs text-destructive">
              {getErrorMessage(
                categoriesQuery.error,
                "Não foi possível carregar as categorias.",
              )}{" "}
              <button
                type="button"
                onClick={() => void categoriesQuery.refetch()}
                className="underline underline-offset-2"
              >
                Tentar novamente
              </button>
            </p>
          ) : null}
        </div>

        <div className="flex gap-2">
          <Button
            type="submit"
            className="h-9 gap-1.5 rounded-md px-4 text-sm"
          >
            <Search size={14} aria-hidden="true" />
            Filtrar
          </Button>

          {hasFilters || tagInput || categoryInput ? (
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-md px-4 text-sm"
              onClick={handleClearFilters}
            >
              <X size={14} aria-hidden="true" />
              Limpar
            </Button>
          ) : null}
        </div>
      </form>

      {data ? (
        <p className="text-xs text-muted-foreground" role="status">
          {data.totalElements}{" "}
          {data.totalElements === 1 ? "postagem encontrada" : "postagens encontradas"}
        </p>
      ) : null}

      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
          <ArticleCardSkeleton />
        </div>
      ) : isError ? (
        <PostsError
          message={getErrorMessage(
            error,
            "Não foi possível carregar as postagens.",
          )}
          onRetry={() => void refetch()}
        />
      ) : posts.length === 0 ? (
        <PostsEmpty
          title={
            hasFilters
              ? "Nenhuma postagem encontrada com esses filtros."
              : "Nenhuma postagem publicada ainda."
          }
          description={
            hasFilters
              ? "Tente ajustar ou limpar os filtros."
              : "Assim que uma nova postagem for publicada, ela aparecerá aqui."
          }
        />
      ) : (
        <div
          aria-busy={isFetching}
          className={
            isFetching
              ? "grid gap-4 opacity-70 transition-opacity sm:grid-cols-2 lg:grid-cols-3"
              : "grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Paginação das postagens"
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <p className="text-xs text-muted-foreground">
            Página {currentPage + 1} de {totalPages}
          </p>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 0 || isFetching}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              Anterior
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage + 1 >= totalPages || isFetching}
              onClick={() => setPage((current) => current + 1)}
            >
              Próxima
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

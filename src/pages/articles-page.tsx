import { Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArticleCard } from "@/features/articles/components/article-card";
import { ArticleCardSkeleton } from "@/features/articles/components/article-card-skeleton";
import { CreatePostDialog } from "@/features/articles/components/create-post-dialog";
import { ManageCategoriesDialog } from "@/features/articles/components/manage-categories-dialog";
import { PostTypeFilter } from "@/features/articles/components/post-type-filter";
import {
  PostsEmpty,
  PostsError,
} from "@/features/articles/components/posts-feedback";
import { useCategories } from "@/features/articles/hooks/use-categories";
import { usePosts } from "@/features/articles/hooks/use-posts";
import type { PostType } from "@/features/articles/types/post";
import { useAuth } from "@/features/auth/context/auth-context";
import {
  canManagePosts,
  canViewDrafts,
} from "@/features/auth/utils/authorization";
import { getErrorMessage } from "@/services/http";

const PAGE_SIZE = 6;

export function ArticlesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [tagInput, setTagInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [appliedTag, setAppliedTag] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");
  const [postType, setPostType] = useState<PostType>("NORMAL");

  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];

  const canFilterDrafts = canViewDrafts(user);
  const postTypeFilter: PostType = canFilterDrafts ? postType : "NORMAL";
  const isDraftFilter = postTypeFilter === "DRAFT";

  const { data, isPending, isError, error, isFetching, refetch } = usePosts({
    page,
    size: PAGE_SIZE,
    tag: appliedTag || undefined,
    category: appliedCategory || undefined,
    postType: postTypeFilter,
  });

  const posts = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const currentPage = data?.number ?? page;
  const hasFilters =
    appliedTag !== "" || appliedCategory !== "" || postTypeFilter !== "NORMAL";
  const canClear = hasFilters || tagInput !== "" || categoryInput !== "";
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
    setPostType("NORMAL");
    setPage(0);
  }

  function handlePostTypeChange(nextPostType: PostType) {
    setPostType(nextPostType);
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
        className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-lg border border-border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
        onSubmit={handleFilterSubmit}
        aria-label="Filtrar postagens"
      >
        <div className="flex items-center gap-2.5 sm:min-w-40 sm:flex-1">
          <label
            htmlFor="filter-tag"
            className="flex h-8 shrink-0 items-center text-xs font-medium text-foreground"
          >
            Tag:
          </label>

          <Input
            id="filter-tag"
            type="text"
            value={tagInput}
            onChange={(event) => setTagInput(event.target.value)}
            placeholder="ex.: java"
            className="h-8 min-w-0 flex-1 rounded-md text-sm"
          />
        </div>

        <div className="flex items-start gap-2.5 sm:min-w-40 sm:flex-1">
          <label
            htmlFor="filter-category"
            className="flex h-8 shrink-0 items-center text-xs font-medium text-foreground"
          >
            Categoria:
          </label>

          <div className="min-w-0 flex-1 space-y-1">
            <select
              id="filter-category"
              value={categoryInput}
              onChange={(event) => setCategoryInput(event.target.value)}
              disabled={categoriesQuery.isPending}
              className="h-8 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">
                {categoriesQuery.isPending ? "Carregando..." : "Todas"}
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
        </div>

        {canFilterDrafts ? (
          <div className="flex items-center gap-2.5 sm:shrink-0">
            <span
              id="filter-type-label"
              className="flex h-8 shrink-0 items-center text-xs font-medium text-foreground"
            >
              Tipo:
            </span>

            <PostTypeFilter
              value={postTypeFilter}
              labelledBy="filter-type-label"
              onChange={handlePostTypeChange}
            />
          </div>
        ) : null}

        <div className="flex items-center gap-3 sm:shrink-0">
          <Button
            type="submit"
            className="h-8 w-24 gap-1.5 rounded-md px-3 text-xs"
          >
            <Search size={14} aria-hidden="true" />
            Filtrar
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={!canClear}
            className="h-8 w-24 gap-1.5 rounded-md px-3 text-xs text-foreground disabled:opacity-100"
            onClick={handleClearFilters}
          >
            <X size={14} aria-hidden="true" />
            Limpar
          </Button>
        </div>
      </form>

      {data ? (
        <p className="text-xs text-muted-foreground" role="status">
          {data.totalElements}{" "}
          {isDraftFilter
            ? data.totalElements === 1
              ? "rascunho encontrado"
              : "rascunhos encontrados"
            : data.totalElements === 1
              ? "postagem encontrada"
              : "postagens encontradas"}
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
            isDraftFilter
              ? "Nenhum rascunho encontrado."
              : hasFilters
                ? "Nenhuma postagem encontrada com esses filtros."
                : "Nenhuma postagem publicada ainda."
          }
          description={
            isDraftFilter
              ? "Desative o filtro de rascunhos para voltar às postagens publicadas."
              : hasFilters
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

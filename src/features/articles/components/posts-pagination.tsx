import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildPageItems } from "@/features/articles/utils/pagination";

interface PostsPaginationProps {
  currentPage: number;
  totalPages: number;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
}

export function PostsPagination({
  currentPage,
  totalPages,
  isFetching = false,
  onPageChange,
}: PostsPaginationProps) {
  const [jumpValue, setJumpValue] = useState("");
  const [jumpError, setJumpError] = useState<string | null>(null);

  const currentPageNumber = currentPage + 1;
  const pageItems = buildPageItems(currentPageNumber, totalPages);

  function goToPage(page: number) {
    if (
      isFetching ||
      page === currentPage ||
      page < 0 ||
      page >= totalPages
    ) {
      return;
    }

    setJumpError(null);
    onPageChange(page);
  }

  function handleJumpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const targetPage = Number(jumpValue);

    if (
      !Number.isInteger(targetPage) ||
      targetPage < 1 ||
      targetPage > totalPages
    ) {
      setJumpError(`Informe uma página entre 1 e ${totalPages}.`);
      return;
    }

    setJumpError(null);
    setJumpValue("");

    if (targetPage - 1 !== currentPage) {
      onPageChange(targetPage - 1);
    }
  }

  return (
    <nav
      aria-label="Paginação das postagens"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
    >
      <p className="text-xs text-muted-foreground" role="status">
        Página {currentPageNumber} de {totalPages}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Primeira página"
            disabled={currentPage <= 0 || isFetching}
            onClick={() => goToPage(0)}
          >
            <ChevronFirst aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Página anterior"
            disabled={currentPage <= 0 || isFetching}
            onClick={() => goToPage(currentPage - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>

          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="inline-flex size-7 items-center justify-center text-xs text-muted-foreground select-none"
              >
                …
              </span>
            ) : (
              <Button
                key={item}
                type="button"
                variant={item === currentPageNumber ? "default" : "outline"}
                size="sm"
                aria-label={`Página ${item}`}
                aria-current={item === currentPageNumber ? "page" : undefined}
                disabled={isFetching}
                onClick={() => goToPage(item - 1)}
                className="min-w-7 px-2"
              >
                {item}
              </Button>
            ),
          )}

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Próxima página"
            disabled={currentPage + 1 >= totalPages || isFetching}
            onClick={() => goToPage(currentPage + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Última página"
            disabled={currentPage + 1 >= totalPages || isFetching}
            onClick={() => goToPage(totalPages - 1)}
          >
            <ChevronLast aria-hidden="true" />
          </Button>
        </div>

        <div className="flex flex-col gap-1">
          <form className="flex items-center gap-2" noValidate onSubmit={handleJumpSubmit}>
            <label
              htmlFor="pagination-jump"
              className="text-xs font-medium text-foreground"
            >
              Ir para:
            </label>

            <Input
              id="pagination-jump"
              type="number"
              inputMode="numeric"
              min={1}
              max={totalPages}
              value={jumpValue}
              onChange={(event) => {
                setJumpValue(event.target.value);
                setJumpError(null);
              }}
              disabled={isFetching}
              aria-invalid={jumpError ? true : undefined}
              aria-describedby={
                jumpError ? "pagination-jump-error" : undefined
              }
              className="h-7 w-16 rounded-md text-center text-xs"
            />

            <Button
              type="submit"
              size="sm"
              disabled={isFetching || jumpValue.trim() === ""}
            >
              Ir
            </Button>
          </form>

          {jumpError ? (
            <p
              id="pagination-jump-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {jumpError}
            </p>
          ) : null}
        </div>
      </div>
    </nav>
  );
}

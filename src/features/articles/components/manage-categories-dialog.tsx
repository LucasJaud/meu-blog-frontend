import { Tags, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCategories } from "@/features/articles/hooks/use-categories";
import {
  useCreateCategory,
  useDeleteCategory,
} from "@/features/articles/hooks/use-category-mutations";
import { useRateLimitCooldown } from "@/hooks/use-rate-limit-cooldown";
import { getErrorMessage } from "@/services/http";

export function ManageCategoriesDialog() {
  const [open, setOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const { isCoolingDown, remainingSeconds, startCooldown } =
    useRateLimitCooldown();

  const categoriesQuery = useCategories({ enabled: open });
  const createCategoryMutation = useCreateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen) {
      setFormError(null);
      setConfirmingId(null);
      setNewCategoryName("");
    }
  }

  async function handleCreateCategory() {
    if (isCoolingDown) {
      return;
    }

    const name = newCategoryName.trim();

    if (!name) {
      setFormError("Informe o nome da categoria.");
      return;
    }

    setFormError(null);

    try {
      await createCategoryMutation.mutateAsync(name.toLowerCase());
      setNewCategoryName("");
    } catch (error) {
      startCooldown(error);
      setFormError(
        getErrorMessage(error, "Não foi possível criar a categoria."),
      );
    }
  }

  async function handleDeleteCategory(id: number) {
    if (isCoolingDown) {
      return;
    }

    setFormError(null);

    try {
      await deleteCategoryMutation.mutateAsync(id);
      setConfirmingId(null);
    } catch (error) {
      startCooldown(error);
      setFormError(
        getErrorMessage(error, "Não foi possível excluir a categoria."),
      );
    }
  }

  const categories = categoriesQuery.data ?? [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-1.5 rounded-md px-4 text-sm"
          />
        }
      >
        <Tags size={16} aria-hidden="true" />
        Categorias
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Gerenciar categorias</DialogTitle>
          <DialogDescription>
            Crie e remova as categorias usadas nas postagens.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            void handleCreateCategory();
          }}
        >
          <label
            htmlFor="manage-category-name"
            className="text-xs font-medium text-foreground"
          >
            Nova categoria
          </label>

          <div className="flex gap-2">
            <Input
              id="manage-category-name"
              type="text"
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="Nome da categoria"
              maxLength={40}
            />

            <Button
              type="submit"
              disabled={
                createCategoryMutation.isPending ||
                isCoolingDown ||
                !newCategoryName.trim()
              }
            >
              {createCategoryMutation.isPending
                ? "Criando..."
                : isCoolingDown
                  ? `Aguarde ${remainingSeconds}s`
                  : "Criar"}
            </Button>
          </div>
        </form>

        {formError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {formError}
          </p>
        ) : null}

        <div className="max-h-72 overflow-y-auto rounded-md border border-border">
          {categoriesQuery.isPending ? (
            <p role="status" className="p-4 text-sm text-muted-foreground">
              Carregando categorias...
            </p>
          ) : categoriesQuery.isError ? (
            <div role="alert" className="space-y-2 p-4">
              <p className="text-sm text-destructive">
                {getErrorMessage(
                  categoriesQuery.error,
                  "Não foi possível carregar as categorias.",
                )}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void categoriesQuery.refetch()}
              >
                Tentar novamente
              </Button>
            </div>
          ) : categories.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">
              Nenhuma categoria cadastrada.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <span className="text-sm text-foreground">
                    {category.name}
                  </span>

                  {confirmingId === category.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        Excluir?
                      </span>

                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => void handleDeleteCategory(category.id)}
                        disabled={
                          deleteCategoryMutation.isPending || isCoolingDown
                        }
                      >
                        Confirmar
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmingId(null)}
                      >
                        Cancelar
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Excluir categoria ${category.name}`}
                      title={`Excluir categoria ${category.name}`}
                      onClick={() => {
                        setFormError(null);
                        setConfirmingId(category.id);
                      }}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Fechar
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

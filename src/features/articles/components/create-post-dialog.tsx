import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/features/articles/hooks/use-categories";
import { useCreateCategory } from "@/features/articles/hooks/use-category-mutations";
import { useCreatePost } from "@/features/articles/hooks/use-create-post";
import {
  createPostSchema,
  type CreatePostFormData,
} from "@/features/articles/schemas/create-post-schema";
import { useRateLimitCooldown } from "@/hooks/use-rate-limit-cooldown";
import { getErrorMessage } from "@/services/http";

export function CreatePostDialog() {
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const { isCoolingDown, remainingSeconds, startCooldown } =
    useRateLimitCooldown();

  const categoriesQuery = useCategories({ enabled: open });
  const createCategoryMutation = useCreateCategory();
  const createPostMutation = useCreatePost();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreatePostFormData>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "",
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen) {
      setFormError(null);
      setCategoryError(null);
      setShowNewCategory(false);
      setNewCategoryName("");
    }
  }

  async function handleCreateCategory() {
    if (isCoolingDown) {
      return;
    }

    const name = newCategoryName.trim();

    if (!name) {
      setCategoryError("Informe o nome da categoria.");
      return;
    }

    setCategoryError(null);

    try {
      const normalizedName = name.toLowerCase();
      await createCategoryMutation.mutateAsync(normalizedName);
      setValue("category", normalizedName, { shouldValidate: true });
      setNewCategoryName("");
      setShowNewCategory(false);
    } catch (error) {
      startCooldown(error);
      setCategoryError(
        getErrorMessage(error, "Não foi possível criar a categoria."),
      );
    }
  }

  async function handleCreatePost(values: CreatePostFormData) {
    if (isCoolingDown) {
      return;
    }

    setFormError(null);

    try {
      await createPostMutation.mutateAsync(values);
      reset();
      setOpen(false);
    } catch (error) {
      startCooldown(error);
      setFormError(
        getErrorMessage(error, "Não foi possível publicar a postagem."),
      );
    }
  }

  const categories = categoriesQuery.data ?? [];
  const isSaving = isSubmitting || createPostMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button className="h-9 gap-1.5 rounded-md px-4 text-sm" />}
      >
        <Plus size={16} aria-hidden="true" />
        Adicionar postagem
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar postagem</DialogTitle>
          <DialogDescription>
            Preencha os campos abaixo para publicar uma nova postagem.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(handleCreatePost)}
          noValidate
        >
          <div className="space-y-1.5">
            <label
              htmlFor="post-title"
              className="text-xs font-medium text-foreground"
            >
              Título
            </label>

            <Input
              id="post-title"
              type="text"
              placeholder="Título da postagem"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "post-title-error" : undefined}
              {...register("title")}
            />

            {errors.title ? (
              <p
                id="post-title-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="post-category"
              className="text-xs font-medium text-foreground"
            >
              Categoria
            </label>

            <div className="flex gap-2">
              <select
                id="post-category"
                className="h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 py-1 text-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20"
                aria-invalid={errors.category ? true : undefined}
                aria-describedby={
                  errors.category ? "post-category-error" : undefined
                }
                disabled={categoriesQuery.isPending}
                {...register("category")}
              >
                <option value="">
                  {categoriesQuery.isPending
                    ? "Carregando categorias..."
                    : "Selecione uma categoria"}
                </option>

                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCategoryError(null);
                  setShowNewCategory((visible) => !visible);
                }}
              >
                Nova
              </Button>
            </div>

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

            {errors.category ? (
              <p
                id="post-category-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.category.message}
              </p>
            ) : null}

            {showNewCategory ? (
              <div className="mt-2 space-y-1.5">
                <label
                  htmlFor="new-category-name"
                  className="text-xs font-medium text-foreground"
                >
                  Nova categoria
                </label>

                <div className="flex gap-2">
                  <Input
                    id="new-category-name"
                    type="text"
                    value={newCategoryName}
                    onChange={(event) =>
                      setNewCategoryName(event.target.value)
                    }
                    placeholder="Nome da categoria"
                    maxLength={40}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleCreateCategory()}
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

                {categoryError ? (
                  <p role="alert" className="text-xs text-destructive">
                    {categoryError}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="post-content"
              className="text-xs font-medium text-foreground"
            >
              Conteúdo
            </label>

            <Textarea
              id="post-content"
              rows={8}
              placeholder="Escreva o conteúdo da postagem..."
              aria-invalid={errors.content ? true : undefined}
              aria-describedby={
                errors.content ? "post-content-error" : "post-content-hint"
              }
              {...register("content")}
            />

            <p
              id="post-content-hint"
              className="text-[0.65rem] text-muted-foreground"
            >
              Use #hashtags no conteúdo para gerar tags automaticamente.
            </p>

            {errors.content ? (
              <p
                id="post-content-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.content.message}
              </p>
            ) : null}
          </div>

          {formError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {formError}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancelar
            </DialogClose>

            <Button
              type="submit"
              disabled={isSaving || isCoolingDown}
            >
              {isSaving
                ? "Publicando..."
                : isCoolingDown
                  ? `Aguarde ${remainingSeconds}s`
                  : "Postar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

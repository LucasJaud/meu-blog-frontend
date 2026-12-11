import { Plus } from "lucide-react";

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

export function CreatePostDialog() {
  return (
    <Dialog>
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
            Preencha os campos abaixo para preparar uma nova postagem.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => event.preventDefault()}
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
              name="title"
              type="text"
              placeholder="Título da postagem"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="post-image"
              className="text-xs font-medium text-foreground"
            >
              Imagem de capa
            </label>

            <Input
              id="post-image"
              name="cover"
              type="file"
              accept="image/*"
              aria-describedby="post-image-hint"
            />

            <p
              id="post-image-hint"
              className="text-[0.65rem] text-muted-foreground"
            >
              Formatos aceitos: JPG, PNG ou WebP.
            </p>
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
              name="content"
              rows={6}
              placeholder="Escreva o conteúdo da postagem..."
            />
          </div>

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
            >
              Cancelar
            </DialogClose>

            <Button type="button">Postar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

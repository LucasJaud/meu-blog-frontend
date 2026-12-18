import { z } from "zod";

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(155, "O título deve ter no máximo 155 caracteres."),
  content: z
    .string()
    .trim()
    .min(1, "Informe o conteúdo.")
    .max(5000, "O conteúdo deve ter no máximo 5000 caracteres."),
  category: z.string().trim().min(1, "Selecione uma categoria."),
});

export type CreatePostFormData = z.infer<typeof createPostSchema>;

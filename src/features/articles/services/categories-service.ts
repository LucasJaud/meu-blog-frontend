import { api } from "@/services/api";

import type { Category } from "@/features/articles/types/post";

const CATEGORIES_PATH = "/api/v1/category";

export async function listCategories(): Promise<Category[]> {
  const categories = await api.get<Category[]>(CATEGORIES_PATH);

  return [...categories].sort((first, second) =>
    first.name.localeCompare(second.name, "pt-BR"),
  );
}

export function createCategory(name: string): Promise<void> {
  return api.post<void>(CATEGORIES_PATH, { category: name.trim() });
}

export function deleteCategory(id: number): Promise<void> {
  return api.delete<void>(`${CATEGORIES_PATH}/${id}`);
}

import { useQuery } from "@tanstack/react-query";

import { listCategories } from "@/features/articles/services/categories-service";

import { categoryKeys } from "./query-keys";

interface UseCategoriesOptions {
  enabled?: boolean;
}

export function useCategories({ enabled = true }: UseCategoriesOptions = {}) {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: listCategories,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

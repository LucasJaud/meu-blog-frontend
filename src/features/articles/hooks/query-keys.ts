import type { PostFilters } from "@/features/articles/types/post";

export const postKeys = {
  all: ["posts"] as const,
  list: (filters: PostFilters) => ["posts", "list", filters] as const,
  detail: (slug: string) => ["posts", "detail", slug] as const,
};

export const categoryKeys = {
  all: ["categories"] as const,
};

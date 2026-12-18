import { useQuery } from "@tanstack/react-query";

import { getPostBySlug } from "@/features/articles/services/posts-service";

import { postKeys } from "./query-keys";

export function usePost(slug: string | null) {
  return useQuery({
    queryKey: postKeys.detail(slug ?? ""),
    queryFn: () =>
      slug === null ? Promise.resolve(null) : getPostBySlug(slug),
    enabled: slug !== null,
  });
}

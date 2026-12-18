import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { listPosts } from "@/features/articles/services/posts-service";
import type { PostFilters } from "@/features/articles/types/post";

import { postKeys } from "./query-keys";

export function usePosts(filters: PostFilters) {
  return useQuery({
    queryKey: postKeys.list(filters),
    queryFn: () => listPosts(filters),
    placeholderData: keepPreviousData,
  });
}

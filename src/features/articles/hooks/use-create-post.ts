import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createPost } from "@/features/articles/services/posts-service";
import type { CreatePostInput } from "@/features/articles/types/post";

import { postKeys } from "./query-keys";

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePostInput) => createPost(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
  });
}

import { api, ApiError } from "@/services/api";

import type {
  CreatePostInput,
  Page,
  Post,
  PostFilters,
} from "@/features/articles/types/post";

const POSTS_PATH = "/api/v1/posts";

function buildQueryString(filters: PostFilters): string {
  const params = new URLSearchParams();

  params.set("page", String(filters.page));
  params.set("size", String(filters.size));
  params.set("sort", "createdAt,desc");

  if (filters.tag?.trim()) {
    params.set("tag", filters.tag.trim());
  }

  if (filters.category?.trim()) {
    params.set("category", filters.category.trim());
  }

  params.set("postType", filters.postType ?? "NORMAL");

  return params.toString();
}

export function listPosts(filters: PostFilters): Promise<Page<Post>> {
  return api.get<Page<Post>>(`${POSTS_PATH}?${buildQueryString(filters)}`);
}

export function createPost(input: CreatePostInput): Promise<Post> {
  return api.post<Post>(POSTS_PATH, input);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    return await api.get<Post>(
      `${POSTS_PATH}/${encodeURIComponent(slug)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

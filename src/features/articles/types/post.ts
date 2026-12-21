export interface Category {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  content: string;
  category: Category;
  createdAt: string;
  updatedAt: string;
  draft: boolean;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export type PostType = "NORMAL" | "DRAFT" | "ALL";

export interface PostFilters {
  page: number;
  size: number;
  tag?: string;
  category?: string;
  postType?: PostType;
}

export interface CreatePostInput {
  title: string;
  content: string;
  category: string;
}

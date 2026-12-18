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

export interface PostFilters {
  page: number;
  size: number;
  tag?: string;
  category?: string;
}

export interface CreatePostInput {
  title: string;
  content: string;
  category: string;
}

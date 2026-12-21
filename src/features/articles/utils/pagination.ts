export type PageItem = number | "ellipsis";

export function buildPageItems(
  currentPage: number,
  totalPages: number,
): PageItem[] {
  if (totalPages <= 0) {
    return [];
  }

  const expandedPages = new Set<number>([
    Math.max(1, currentPage - 1),
    currentPage,
    Math.min(totalPages, currentPage + 1),
  ]);

  expandedPages.add(1);
  expandedPages.add(totalPages);

  const sortedPages = [...expandedPages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((left, right) => left - right);

  const pages = new Set(sortedPages);

  for (let index = 1; index < sortedPages.length; index += 1) {
    const previous = sortedPages[index - 1];
    const next = sortedPages[index];

    if (next - previous === 2) {
      pages.add(previous + 1);
    }
  }

  const finalPages = [...pages].sort((left, right) => left - right);
  const items: PageItem[] = [];
  let previousPage: number | null = null;

  for (const page of finalPages) {
    if (previousPage !== null && page - previousPage > 1) {
      items.push("ellipsis");
    }

    items.push(page);
    previousPage = page;
  }

  return items;
}

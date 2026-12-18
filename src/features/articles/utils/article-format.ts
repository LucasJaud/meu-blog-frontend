const WORDS_PER_MINUTE = 200;
const DEFAULT_EXCERPT_LENGTH = 160;

export function deriveExcerpt(
  content: string,
  maxLength = DEFAULT_EXCERPT_LENGTH,
): string {
  const plainText = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (plainText.length <= maxLength) {
    return plainText;
  }

  return `${plainText.slice(0, maxLength).trimEnd()}…`;
}

export function estimateReadingTime(content: string): number {
  const words = content.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;

  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function formatPublishedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

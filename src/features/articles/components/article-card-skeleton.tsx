import { cn } from "@/lib/utils";

interface ArticleCardSkeletonProps {
  featured?: boolean;
}

export function ArticleCardSkeleton({
  featured = false,
}: ArticleCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex animate-pulse flex-col rounded-lg border border-border bg-card p-6",
        featured && "border-primary/30 p-6 sm:p-8",
      )}
    >
      <div className="h-5 w-24 rounded-full bg-muted" />
      <div className="mt-4 h-7 w-3/4 rounded-sm bg-muted" />
      <div className="mt-4 h-4 w-full rounded-sm bg-muted" />
      <div className="mt-2 h-4 w-5/6 rounded-sm bg-muted" />
      <div className="mt-10 h-4 w-40 rounded-sm bg-muted" />
    </div>
  );
}

import { cn } from "@/lib/utils";

import type { PostType } from "@/features/articles/types/post";

interface PostTypeOption {
  value: PostType;
  label: string;
}

const OPTIONS: PostTypeOption[] = [
  { value: "NORMAL", label: "Publicadas" },
  { value: "DRAFT", label: "Rascunhos" },
  { value: "ALL", label: "Todas" },
];

interface PostTypeFilterProps {
  value: PostType;
  labelledBy: string;
  onChange: (value: PostType) => void;
}

export function PostTypeFilter({
  value,
  labelledBy,
  onChange,
}: PostTypeFilterProps) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-muted/40 p-0.5"
    >
      {OPTIONS.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-full items-center justify-center rounded-[5px] px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring/50",
              isActive
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

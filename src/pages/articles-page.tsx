import { CreatePostDialog } from "@/features/articles/components/create-post-dialog";
import { useAuth } from "@/features/auth/context/auth-context";
import { isOwner } from "@/features/auth/utils/authorization";

export function ArticlesPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-primary">{"// postagens"}</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Postagens
          </h1>
        </div>

        {isOwner(user) ? <CreatePostDialog /> : null}
      </header>
    </div>
  );
}

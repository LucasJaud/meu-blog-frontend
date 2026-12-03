import { USER_ROLE_LABELS } from "@/features/auth/constants/user-role-labels";
import {
  MOCK_PASSWORD,
  mockAccounts,
} from "@/features/auth/services/mock-auth";

interface MockAccountsHintProps {
  onSelect: (email: string) => void;
}

export function MockAccountsHint({ onSelect }: MockAccountsHintProps) {
  return (
    <section
      aria-labelledby="mock-accounts-title"
      className="mt-6 rounded-md border border-dashed border-border bg-muted/40 p-4"
    >
      <h2
        id="mock-accounts-title"
        className="font-mono text-xs font-medium text-primary"
      >
        {"// contas de teste (mock)"}
      </h2>

      <p className="mt-2 text-xs text-muted-foreground">
        Selecione uma conta para preencher o formulário. Senha de todas:{" "}
        <code className="rounded-sm bg-elevated px-1 py-0.5 font-mono text-foreground">
          {MOCK_PASSWORD}
        </code>
      </p>

      <ul className="mt-3 space-y-1">
        {mockAccounts.map(({ email, user }) => (
          <li key={user.id}>
            <button
              type="button"
              onClick={() => onSelect(email)}
              className="flex w-full items-center justify-between gap-3 rounded-sm px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium text-foreground">
                  {user.name}
                </span>
                <span className="block truncate font-mono text-muted-foreground">
                  {email}
                </span>
              </span>

              <span className="shrink-0 rounded-sm border border-border px-1.5 py-0.5 font-mono text-[0.65rem] text-muted-foreground uppercase">
                {USER_ROLE_LABELS[user.role]}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

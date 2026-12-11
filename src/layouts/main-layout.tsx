
import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { USER_ROLE_LABELS } from "@/features/auth/constants/user-role-labels";
import { useAuth } from "@/features/auth/context/auth-context";

const GITHUB_URL = "https://github.com/lucasJaud";
// TODO: substituir pela URL real do LinkedIn.
const LINKEDIN_URL = "https://www.linkedin.com/in/SEU-PERFIL";

const socialLinks = [
  { label: "GitHub", href: GITHUB_URL, icon: GithubLogo },
  { label: "LinkedIn", href: LINKEDIN_URL, icon: LinkedinLogo },
];

export function MainLayout() {
  const { user, isAuthenticated, isBootstrapping, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors hover:text-primary ${
      isActive ? "text-primary" : "text-muted-foreground"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link
            to="/"
            className="font-mono text-lg font-semibold text-primary"
          >
            {"<dev.blog />"}
          </Link>

          <nav className="flex items-center gap-6">
            <NavLink to="/" end className={navClass}>
              Início
            </NavLink>

            <NavLink to="/postagens" className={navClass}>
              Postagens
            </NavLink>

            <NavLink to="/sobre" className={navClass}>
              Sobre
            </NavLink>

            {isBootstrapping ? null : isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-2 sm:flex">
                  <span className="text-sm text-foreground">
                    {user.name}
                  </span>

                  <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[0.65rem] text-primary uppercase">
                    {USER_ROLE_LABELS[user.role]}
                  </span>
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  Sair
                </Button>
              </div>
            ) : (
              <NavLink to="/login" className={navClass}>
                Entrar
              </NavLink>
            )}

            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 font-mono text-xs text-muted-foreground">
          <p>
            Lucas Pedro <span aria-hidden="true">·</span> ©{" "}
            {new Date().getFullYear()} dev.blog
          </p>

          <nav
            aria-label="Redes sociais"
            className="flex items-center gap-4"
          >
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} de Lucas Pedro (abre em nova aba)`}
                title={label}
                className="text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon size={16} weight="fill" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}

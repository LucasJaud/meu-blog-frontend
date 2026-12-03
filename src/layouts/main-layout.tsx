
import { Link, NavLink, Outlet } from "react-router-dom";

import { ThemeToggle } from "@/components/shared/theme-toggle";

export function MainLayout() {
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

            <NavLink to="/artigos" className={navClass}>
              Artigos
            </NavLink>

            <NavLink to="/sobre" className={navClass}>
              Sobre
            </NavLink>

            <NavLink to="/login" className={navClass}>
              Login
            </NavLink>

            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted-foreground">
          <p className="font-mono">
            © {new Date().getFullYear()} dev.blog
          </p>
        </div>
      </footer>
    </div>
  );
}

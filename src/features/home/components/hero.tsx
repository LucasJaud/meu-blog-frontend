import { Link } from "react-router-dom";

import { buttonVariants } from "@/components/ui/button";

function TerminalCard() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
    >
      <div className="flex items-center gap-2 border-b border-border bg-elevated px-4 py-3">
        <span className="size-2.5 rounded-full bg-destructive/60" />
        <span className="size-2.5 rounded-full bg-warning/70" />
        <span className="size-2.5 rounded-full bg-primary/70" />

        <span className="ml-auto font-mono text-[0.65rem] text-muted-foreground">
          bash
        </span>
      </div>

      <div className="space-y-3 p-5 font-mono text-xs leading-relaxed sm:p-6">
        <p>
          <span className="text-primary">~/dev.blog</span>{" "}
          <span className="text-muted-foreground">$</span> whoami
        </p>
        <p className="text-secondary-foreground">lucas.pedro</p>

        <p className="pt-2">
          <span className="text-primary">~/dev.blog</span>{" "}
          <span className="text-muted-foreground">$</span> cat foco.txt
        </p>
        <p className="text-secondary-foreground">
          java · spring boot · react · arquitetura
        </p>

        <p className="pt-2">
          <span className="text-primary">~/dev.blog</span>{" "}
          <span className="text-muted-foreground">$</span>{" "}
          <span className="inline-block h-3 w-1.5 translate-y-0.5 bg-primary" />
        </p>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid items-center gap-10 py-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-8"
    >
      <div>
        <p className="font-mono text-xs text-muted-foreground">
          <span className="text-primary">~/</span> lucas pedro ·
          desenvolvedor de software
        </p>

        <h1
          id="hero-title"
          className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
        >
          Código, arquitetura e{" "}
          <span className="text-primary">aprendizado contínuo</span>.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Postagens sobre Java, Spring Boot, React e as decisões de
          engenharia por trás de software bem construído.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/postagens"
            className={buttonVariants({
              size: "lg",
              className: "h-10 rounded-md px-5 text-sm",
            })}
          >
            Ler postagens
          </Link>

          <Link
            to="/sobre"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "h-10 rounded-md px-5 text-sm",
            })}
          >
            Sobre mim
          </Link>
        </div>
      </div>

      <TerminalCard />
    </section>
  );
}

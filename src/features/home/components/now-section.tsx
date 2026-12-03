import { SectionHeading } from "@/features/home/components/section-heading";

const nowItems = [
  {
    label: "Construindo",
    description:
      "Este blog: front-end em React + TypeScript e API em Java + Spring Boot.",
  },
  {
    label: "Estudando",
    description:
      "Arquitetura de software, autenticação e boas práticas para APIs REST.",
  },
  {
    label: "Escrevendo",
    description:
      "Notas sobre decisões técnicas que aparecem em projetos reais.",
  },
];

export function NowSection() {
  return (
    <section aria-labelledby="now-title">
      <SectionHeading
        id="now-title"
        label="// agora"
        title="O que estou fazendo"
      />

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {nowItems.map(({ label, description }) => (
          <div
            key={label}
            className="rounded-lg border border-border bg-card p-5"
          >
            <dt className="font-mono text-xs tracking-wide text-primary uppercase">
              {label}
            </dt>

            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

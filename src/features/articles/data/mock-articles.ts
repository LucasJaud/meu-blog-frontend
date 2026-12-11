import type { ArticleSummary } from "@/features/articles/types/article";

// TODO: substituir pelos dados da API quando o contrato de postagens existir.
export const mockArticles = [
  {
    slug: "spring-boot-api-rest-postgresql",
    title: "Spring Boot na prática: modelando uma API REST",
    excerpt:
      "Do domínio ao endpoint: decisões de modelagem, validação e persistência com Spring Boot e PostgreSQL.",
    tags: ["Java", "Spring Boot", "PostgreSQL"],
    publishedAt: "27 nov 2026",
    readingTimeMinutes: 9,
    featured: true,
  },
  {
    slug: "react-tanstack-query-fluxo-de-dados",
    title: "React, TanStack Query e o fluxo de dados que escala",
    excerpt:
      "Como separar componentes, hooks e serviços para manter o cache e os estados assíncronos sob controle.",
    tags: ["React", "TypeScript", "TanStack Query"],
    publishedAt: "18 nov 2026",
    readingTimeMinutes: 7,
  },
  {
    slug: "arquitetura-feature-based-na-pratica",
    title: "Arquitetura feature-based na prática",
    excerpt:
      "Uma forma de organizar o front-end por funcionalidade sem criar pastas genéricas e dependências escondidas.",
    tags: ["Arquitetura", "React"],
    publishedAt: "10 nov 2026",
    readingTimeMinutes: 6,
  },
  {
    slug: "jwt-em-memoria-refresh-token",
    title: "JWT em memória e refresh token sem atalhos",
    excerpt:
      "Os cuidados que fazem diferença ao lidar com access token, cookie HttpOnly e renovação de sessão.",
    tags: ["Segurança", "Java", "Spring Boot"],
    publishedAt: "29 out 2026",
    readingTimeMinutes: 8,
  },
] satisfies ArticleSummary[];

export const featuredArticle: ArticleSummary = mockArticles[0];

export const recentArticles: ArticleSummary[] = mockArticles
  .filter((article) => !article.featured)
  .slice(0, 3);

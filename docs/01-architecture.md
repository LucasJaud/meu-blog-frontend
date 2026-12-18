# Arquitetura do Front-end

## 1. Visão geral

O front-end será uma aplicação SPA desenvolvida com React e TypeScript.

A aplicação consumirá uma API REST independente, implementada com Spring Boot.

A arquitetura será baseada em funcionalidades (*feature-based architecture*), permitindo que cada módulo concentre seus próprios componentes e regras específicas.

## 2. Estrutura de diretórios

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers/
├── assets/
├── components/
│   ├── ui/
│   └── shared/
├── features/
│   ├── articles/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── schemas/
│   │   └── types/
│   ├── auth/
│   ├── comments/
│   └── users/
├── layouts/
├── pages/
├── services/
│   ├── api.ts
│   ├── csrf.ts
│   └── http.ts
├── hooks/
├── lib/
├── styles/
├── types/
└── utils/
```

## 3. Responsabilidades

### app

Configurações globais da aplicação, roteamento e providers.

### components

- `ui`: componentes básicos de interface.
- `shared`: componentes reutilizados em diferentes funcionalidades.

### features

Módulos independentes da aplicação.

Cada módulo pode possuir componentes, hooks, serviços, schemas e tipos próprios.

### layouts

Estruturas visuais compartilhadas entre páginas, como layout público e administrativo.

### pages

Páginas associadas às rotas da aplicação.

### services

Configuração de comunicação com serviços externos, especialmente a API do back-end.

### hooks

Hooks globais e reutilizáveis.

### lib

Configurações e inicializações de bibliotecas externas.

### styles

Estilos globais e configuração de temas.

### types

Tipos compartilhados entre diferentes funcionalidades.

### utils

Funções auxiliares sem responsabilidade de interface ou comunicação HTTP.

## 4. Fluxo de comunicação

```text
Page / Component
       |
       v
Feature Hook
       |
       v
TanStack Query
       |
       v
Feature Service
       |
       v
Fetch Client
       |
       v
Spring Boot REST API
```

Os componentes não devem conhecer detalhes de implementação da API.

## 5. Gerenciamento de estado

- TanStack Query: dados remotos, cache e sincronização com a API.
- React State: estados locais de componentes.
- Context API: estados globais realmente compartilhados, como tema e autenticação quando necessário.
- React Hook Form: estado e controle de formulários.

Evitar introduzir bibliotecas adicionais de gerenciamento global sem uma necessidade concreta.

## 6. Autenticação

A aplicação utilizará:

- JWT de acesso mantido em memória.
- Refresh token em cookie HttpOnly.
- Cliente `fetch` centralizado para adicionar o access token nas requisições autenticadas.
- Renovação controlada do access token.
- Proteção de rotas na interface.

O modelo de dados, o contrato da API e o fluxo de rotação do refresh token estão detalhados em [`04-auth-refresh-token.md`](04-auth-refresh-token.md). A integração de postagens e categorias está em [`05-posts-integration.md`](05-posts-integration.md).

O back-end continuará responsável por validar identidade, permissões e autorização.

## 7. Rotas previstas

### Públicas

- `/` — Página inicial.
- `/postagens` — Listagem de postagens.
- `/postagens/:slug` — Visualização de postagem.
- `/sobre` — Página sobre o autor.
- `/login` — Autenticação.
- `/cadastro` — Cadastro de usuário.

### Autenticadas

- `/perfil` — Perfil do usuário.

### Administração

- `/admin`
- `/admin/postagens`
- `/admin/postagens/:id/editar`

A implementação das rotas administrativas deverá considerar permissões verificadas pelo back-end.

## 8. Renderização e SEO

O projeto começa com Vite e React.

Como o blog depende de páginas públicas indexáveis, será necessário avaliar pré-renderização ou SSR para postagens e páginas públicas.

Essa decisão deve ser validada antes de considerar a aplicação pronta para produção. Uma SPA convencional não deve ser presumida como suficiente para todas as necessidades de SEO.
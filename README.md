# dev.blog

Blog pessoal de **Lucas Pedro**, construído como uma SPA em React e TypeScript. O front-end consome uma API REST independente desenvolvida em Java com Spring Boot.

A aplicação reúne publicação de artigos técnicos, leitura de conteúdo em Markdown, comentários, autenticação e um painel administrativo com controle de permissões. O projeto prioriza organização, acessibilidade, responsividade, segurança e facilidade de manutenção.

## Funcionalidades

### Conteúdo

- Página inicial com apresentação do blog e artigos em destaque.
- Listagem paginada de artigos com título, resumo, tags e data de publicação.
- Leitura de artigos em Markdown com suporte a GitHub Flavored Markdown.
- Blocos de código com destaque de sintaxe, tema claro/escuro e opção de copiar.
- Tempo estimado de leitura e organização por categorias ou tags.
- Página sobre o autor.

### Comentários

- Comentários associados aos artigos, com autor e data.
- Ações de criação, edição e remoção conforme as permissões do usuário.
- Moderação de comentários pela administração.

### Autenticação e perfil

- Login com e-mail e senha.
- Login social com Google OAuth 2.0 e OpenID Connect.
- Sessão com access token em memória e refresh token em cookie `HttpOnly`.
- Renovação controlada do access token.
- Página de perfil do usuário autenticado.
- Controle de acesso por papéis: `owner`, `admin` e `visitor`.

### Administração

- Painel administrativo protegido por autenticação e autorização.
- Criação, edição e remoção de artigos.
- Publicação e atualização de conteúdo.
- Moderação de comentários.
- Ações administrativas disponíveis apenas para os papéis autorizados pelo back-end.

### Experiência

- Tema claro, escuro e preferência do sistema, persistida no navegador.
- Interface mobile-first e responsiva.
- Navegação acessível por teclado e leitores de tela.
- Estados de carregamento, erro e ausência de dados em toda a aplicação.
- Back-end simulado para desenvolvimento local sem dependência da API real.

## Stack

| Área | Tecnologias |
|---|---|
| Base | React 19, TypeScript, Vite |
| Estilização | Tailwind CSS v4, shadcn/ui, `tw-animate-css` |
| Navegação | React Router |
| Dados | TanStack Query, Fetch API |
| Formulários | React Hook Form, Zod |
| Ícones | Lucide React, Phosphor Icons |
| Conteúdo | React Markdown, remark-gfm, Shiki |
| Testes | Vitest, React Testing Library, Playwright |
| Qualidade | Oxlint, TypeScript |

## Requisitos

- Node.js `20.19+` ou `22.12+`.
- npm (o projeto utiliza `package-lock.json`).

## Instalação

```bash
git clone git@github.com:LucasJaud/meu-blog-frontend.git
cd meu-blog-frontend
npm install
cp .env.example .env.local
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`.

## Variáveis de ambiente

| Variável | Descrição | Padrão sugerido |
|---|---|---|
| `VITE_API_URL` | URL base da API REST do back-end | `http://localhost:8080` |
| `VITE_ENABLE_MOCK` | Habilita o back-end simulado (`true` ou `1`) | `false` |

Observações:

- Variáveis com prefixo `VITE_` são incorporadas ao bundle e ficam visíveis no navegador. Nunca armazene segredos nelas.
- Alterações em variáveis de ambiente exigem reiniciar o servidor de desenvolvimento ou refazer o build.
- `.env.local` é ignorado pelo Git e deve conter configurações específicas da máquina.
- `.env.example` é versionado e serve como referência.

### Back-end simulado

O mock permite desenvolver e testar os fluxos de autenticação sem a API real. Ele é habilitado apenas em desenvolvimento e nunca deve ser ativado em produção.

Com `VITE_ENABLE_MOCK=true`, a senha de todas as contas é `mock123`:

| Papel | E-mail |
|---|---|
| Owner | `lucas@dev.blog` |
| Admin | `admin@dev.blog` |
| Visitante | `visitor@dev.blog` |

O formulário de login exibe um painel com essas contas quando o mock está ativo, permitindo preencher as credenciais com um clique. A sessão simulada é mantida em memória.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento com HMR |
| `npm run build` | Verifica os tipos e gera o build de produção |
| `npm run preview` | Serve localmente o build de produção |
| `npm test` | Executa os testes unitários e de integração com Vitest |
| `npm run lint` | Executa o Oxlint |
| `npx playwright test` | Executa os testes end-to-end com Playwright |

## Arquitetura

A aplicação utiliza arquitetura **feature-based**. Cada funcionalidade concentra seus componentes, hooks, serviços, schemas e tipos. Componentes de interface reutilizáveis ficam em `components/ui`, e componentes compartilhados entre funcionalidades em `components/shared`.

### Fluxo de dados

```text
Página / Componente
        |
        v
Hook da funcionalidade
        |
        v
TanStack Query
        |
        v
Serviço da funcionalidade
        |
        v
Cliente Fetch centralizado
        |
        v
API REST (Spring Boot)
```

Os componentes de interface não conhecem detalhes da API. Requisições, cache, estados assíncronos e tratamento de erros são concentrados nas camadas de serviço e de dados.

### Gerenciamento de estado

- **TanStack Query:** dados remotos, cache e sincronização com a API.
- **React State:** estados locais de componentes.
- **Context API:** estados globais compartilhados, como tema e autenticação.
- **React Hook Form:** estado e validação de formulários.

### Estrutura de diretórios

```text
src/
├── app/                  # Configurações globais, providers e rotas
│   ├── env.ts            # Leitura e tipagem das variáveis de ambiente
│   └── providers/        # Tema, TanStack Query, autenticação e roteador
├── assets/               # Imagens e recursos estáticos
├── components/
│   ├── shared/           # Componentes reutilizados entre funcionalidades
│   └── ui/               # Componentes base de interface (shadcn/ui)
├── features/
│   ├── articles/         # Componentes, hooks, serviços, schemas e tipos
│   ├── auth/             # Login, sessão, permissões e contexto
│   ├── comments/         # Comentários e moderação
│   └── users/            # Perfil e gerenciamento de usuários
├── hooks/                # Hooks globais e reutilizáveis
├── layouts/              # Estruturas visuais compartilhadas
├── lib/                  # Configurações e inicializações de bibliotecas
├── pages/                # Páginas associadas às rotas
├── services/             # Cliente HTTP centralizado
├── styles/               # Estilos globais e temas
├── types/                # Tipos compartilhados
├── utils/                # Funções auxiliares
└── main.tsx              # Ponto de entrada da aplicação
```

## Rotas

### Públicas

| Rota | Página |
|---|---|
| `/` | Início |
| `/artigos` | Listagem de artigos |
| `/artigos/:slug` | Leitura de artigo |
| `/sobre` | Sobre o autor |
| `/login` | Autenticação |

### Autenticadas

| Rota | Página |
|---|---|
| `/perfil` | Perfil do usuário |

### Administração

| Rota | Página |
|---|---|
| `/admin` | Visão geral administrativa |
| `/admin/artigos` | Gerenciamento de artigos |
| `/admin/artigos/novo` | Criação de artigo |
| `/admin/artigos/:id/editar` | Edição de artigo |

Rotas administrativas exigem autenticação e autorização. A verificação definitiva de permissões é sempre realizada pelo back-end.

## Autenticação e segurança

- Access token mantido em memória por meio de `src/features/auth/services/access-token.ts`.
- Nenhum token é armazenado em `localStorage` ou `sessionStorage`.
- Refresh token em cookie `HttpOnly`, `Secure` e com `SameSite` definido pelo back-end.
- O cliente HTTP centralizado adiciona o token às requisições autenticadas e envia `credentials: "include"` para permitir o uso do cookie de refresh.
- Renovação controlada do access token e logout com invalidação da sessão.
- Rotas protegidas na interface, sem substituir a autorização do servidor.
- A autorização definitiva é responsabilidade do back-end; informações fornecidas pela interface não são confiáveis.
- Conteúdo Markdown é tratado como não confiável; HTML arbitrário não é renderizado sem sanitização.
- Nenhuma credencial, chave ou segredo é armazenado no código do front-end.

### Papéis

| Papel | Escopo |
|---|---|
| `owner` | Acesso completo ao sistema |
| `admin` | Gestão de artigos e moderação de comentários |
| `visitor` | Leitura de conteúdo e interações permitidas pelo back-end |

## Design e acessibilidade

- O design segue o [design system](docs/03-design-system.md).
- Temas claro, escuro e sistema, com preferência persistida no navegador.
- Tokens de cor, tipografia e espaçamento definidos em `src/index.css`.
- Layout mobile-first e responsivo.
- Componentes com estados de hover, foco, desabilitado e carregamento.
- Foco visível por teclado, labels associadas aos campos, `aria-invalid`, `aria-describedby` e mensagens com `role="alert"`.
- Links externos abrem em nova aba com `rel="noopener noreferrer"`.
- Contraste adequado nos dois temas.

## Testes e qualidade

```bash
npm test
npm run lint
npm run build
```

A estratégia de testes inclui:

- **Testes unitários:** schemas, serviços, funções auxiliares e hooks.
- **Testes de componentes:** formulários, estados de erro e interações com React Testing Library.
- **Testes end-to-end:** fluxos críticos como login, leitura de artigos, comentários e administração com Playwright.

Cenários de sucesso, erro, carregamento e ausência de dados devem ser cobertos.

## Build e deploy

O build de produção é gerado em `dist`:

```bash
npm run build
```

A hospedagem do front-end deve ser estática, como Cloudflare Pages. A variável `VITE_API_URL` precisa ser configurada no ambiente de build, pois as variáveis `VITE_*` são incorporadas ao bundle.

O back-end deve permitir a origem do front-end com credenciais e configurar corretamente CORS, cookies e proteção CSRF.

## Documentação

| Documento | Descrição |
|---|---|
| [`docs/01-architecture.md`](docs/01-architecture.md) | Arquitetura, organização de pastas e fluxo de dados |
| [`docs/02-tech-stack.md`](docs/02-tech-stack.md) | Tecnologias, dependências e variáveis de ambiente |
| [`docs/03-design-system.md`](docs/03-design-system.md) | Cores, tipografia, componentes e temas |
| [`AGENTS.md`](AGENTS.md) | Diretrizes de desenvolvimento e padrões do projeto |

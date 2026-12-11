# dev.blog

Blog pessoal de **Lucas Pedro**, construído como uma SPA em React e TypeScript. O front-end consome uma API REST independente desenvolvida em Java com Spring Boot.

A aplicação reúne publicação de postagens técnicas, leitura de conteúdo em Markdown, comentários, autenticação e um painel administrativo com controle de permissões. O projeto prioriza organização, acessibilidade, responsividade, segurança e facilidade de manutenção.

## Funcionalidades

### Conteúdo

- Página inicial com apresentação do blog e postagens em destaque.
- Listagem paginada de postagens com título, resumo, tags e data de publicação.
- Leitura de postagens em Markdown com suporte a GitHub Flavored Markdown.
- Blocos de código com destaque de sintaxe, tema claro/escuro e opção de copiar.
- Tempo estimado de leitura e organização por categorias ou tags.
- Página sobre o autor.

### Comentários

- Comentários associados às postagens, com autor e data.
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
- Criação, edição e remoção de postagens.
- Publicação e atualização de conteúdo.
- Moderação de comentários.
- Ações administrativas disponíveis apenas para os papéis autorizados pelo back-end.
- O item **Adicionar postagem** é exibido na tela de postagens apenas para usuários com papel `owner`.
- Ao acioná-lo, um modal é aberto; o editor de postagens será implementado quando o contrato da API de postagens estiver definido.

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

- Node.js `^22.22.2`, `^24.15.0` ou `>=26.0.0` (mesma faixa declarada em `engines` no `package.json`).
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
- `VITE_API_URL` deve apontar para a API completa (sem barra final) e corresponder ao `FRONT_URL` configurado no back-end, que define CORS e o retorno do OAuth.
- O servidor de desenvolvimento usa a porta `5173` com `strictPort`, alinhada ao `FRONT_URL=http://localhost:5173` do back-end.

### Integração local com o back-end

O back-end Spring Boot do blog deve estar em execução em `http://localhost:8080` com:

```env
FRONT_URL=http://localhost:5173
```

No front-end, configure o `.env.local`:

```env
VITE_API_URL=http://localhost:8080
VITE_ENABLE_MOCK=false
```

O login com Google exige que o back-end tenha as credenciais do Google configuradas. No Google Cloud Console, a URI de redirecionamento autorizada deve ser:

```text
http://localhost:8080/login/oauth2/code/google
```

Fluxo do login social:

1. O botão **Continuar com Google** redireciona para `http://localhost:8080/oauth2/authorization/google`.
2. Após a autenticação, o back-end redireciona para `/oauth/callback#token=<jwt>`.
3. A página de callback move o token para a memória, remove-o da URL e conclui a sessão.
4. Se já existir uma conta com o e-mail informado, o back-end redireciona para `/oauth/callback?error=username_already_exists`.
5. Outras falhas do OAuth são redirecionadas para `/oauth/failure?reason=oauth_failed`.

### Back-end simulado

O mock permite desenvolver e testar os fluxos de autenticação sem a API real. Ele é habilitado apenas em desenvolvimento e nunca deve ser ativado em produção.

Com `VITE_ENABLE_MOCK=true`, a senha de todas as contas é `mock123`:

| Papel | E-mail |
|---|---|
| Owner | `lucas@dev.blog` |
| Admin | `admin@dev.blog` |
| Visitante | `visitor@dev.blog` |

O formulário de login exibe um painel com essas contas quando o mock está ativo, permitindo preencher as credenciais com um clique. A sessão simulada é mantida em memória.

Com o mock desabilitado, o login usa a API real em `POST /api/v1/auth/login`, enviando `username` e `password` e recebendo o access token JWT.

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

Além de `src/`, o repositório inclui `public/` (assets estáticos e `_headers` do Cloudflare Pages) e `.node-version` (versão do Node usada no build).

## Rotas

### Públicas

| Rota | Página |
|---|---|
| `/` | Início |
| `/postagens` | Listagem de postagens |
| `/postagens/:slug` | Leitura de postagem |
| `/sobre` | Sobre o autor |
| `/login` | Autenticação |
| `/oauth/callback` | Retorno do login com Google (token ou erro) |
| `/oauth/failure` | Falha na autenticação com Google |

### Autenticadas

| Rota | Página |
|---|---|
| `/perfil` | Perfil do usuário |

### Administração

| Rota | Página |
|---|---|
| `/admin` | Visão geral administrativa |
| `/admin/postagens` | Gerenciamento de postagens |
| `/admin/postagens/:id/editar` | Edição de postagem |

Rotas administrativas exigem autenticação e autorização. A verificação definitiva de permissões é sempre realizada pelo back-end.

## Autenticação e segurança

- Login com e-mail e senha via `POST /api/v1/auth/login` quando o mock está desabilitado.
- Login social com Google OAuth 2.0 iniciado pelo back-end em `/oauth2/authorization/google`.
- O retorno do Google chega em `/oauth/callback#token=<jwt>`; o token é movido para a memória e removido da URL imediatamente.
- Access token mantido em memória por meio de `src/features/auth/services/access-token.ts`.
- O front-end lê os claims `sub`, `name` e `role` do JWT apenas para montar o estado de exibição da sessão. A validação da assinatura e a autorização definitiva são realizadas pelo back-end.
- O nome de exibição usa o claim `name`; se estiver ausente ou vazio, usa o `sub` (e-mail/username).
- Falhas do OAuth são tratadas em `/oauth/callback?error=<código>` e `/oauth/failure?reason=<código>`, com mensagens específicas por código:
  - `username_already_exists`: já existe uma conta com o e-mail; orienta a entrar com e-mail e senha.
  - `invalid_email`: o e-mail da conta Google não pode ser usado no blog; orienta a usar outro e-mail ou entrar com e-mail e senha.
  - `oauth_failed`: falha genérica na autenticação com o Google.
  - Códigos desconhecidos usam uma mensagem genérica.
- Nenhum token é armazenado em `localStorage` ou `sessionStorage`.
- Refresh token em cookie `HttpOnly`, `Secure` e com `SameSite` definido pelo back-end. O contrato e o modelo de dados estão em [`docs/04-auth-refresh-token.md`](docs/04-auth-refresh-token.md).
- Bootstrap de sessão: ao carregar a aplicação, `AuthProvider` chama `POST /api/v1/auth/refresh` uma única vez e restaura a sessão a partir do cookie. Enquanto isso, `isBootstrapping` evita o "pisca-deslogado".
- Renovação transparente: uma resposta `401` em rota autenticada dispara um refresh único (compartilhado entre requisições concorrentes) e repete a requisição original uma vez.
- Logout limpa o estado local e chama `POST /api/v1/auth/logout` (best effort) para revogar o refresh e limpar o cookie.
- CSRF: o token é obtido em `GET /api/v1/auth/csrf` e enviado no header `X-XSRF-TOKEN` em `POST`/`PUT`/`PATCH`/`DELETE`; um `403` de CSRF renova o token e repete a requisição uma vez.
- O cliente HTTP centralizado (`src/services/http.ts`) monta a URL base, envia `credentials: "include"` e padroniza erros em `ApiError`; `src/services/api.ts` cuida de autenticação, CSRF e retries.
- Rotas protegidas na interface, sem substituir a autorização do servidor.
- A autorização definitiva é responsabilidade do back-end; informações fornecidas pela interface não são confiáveis.
- Conteúdo Markdown é tratado como não confiável; HTML arbitrário não é renderizado sem sanitização.
- Nenhuma credencial, chave ou segredo é armazenado no código do front-end.

### Papéis

| Papel | Escopo |
|---|---|
| `owner` | Acesso completo ao sistema |
| `admin` | Gestão de postagens e moderação de comentários |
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
- **Testes end-to-end:** fluxos críticos como login, leitura de postagens, comentários e administração com Playwright.

Cenários de sucesso, erro, carregamento e ausência de dados devem ser cobertos.

## Build e deploy

### Build de produção

O build verifica os tipos e gera os arquivos estáticos em `dist`:

```bash
npm run build
```

A saída contém `index.html`, os assets com hash e os arquivos de configuração do Cloudflare (`_headers`). O arquivo `.node-version` fixa o Node em `22.24.0`. A versão precisa atender ao `engines` do `package.json` (`^22.22.2 || ^24.15.0 || >=26.0.0`), exigido pelo jsdom 31/undici 8 — que usam `zlib.createZstdDecompress`, disponível apenas a partir do Node 22.15. Versões anteriores falham ao iniciar os workers do Vitest com `TypeError: Cannot read properties of undefined (reading 'bind')`.

### Cloudflare Pages

O front-end é hospedado como site estático no Cloudflare Pages. O projeto deve ser criado como **Direct Upload**, sem integração Git, pois o build e o deploy são executados pelo GitHub Actions.

| Configuração | Valor |
|---|---|
| Projeto | `meu-blog-frontend` (configurável) |
| Branch de produção | `main` |
| Build command (GitHub Actions) | `npm run build` |
| Build output directory | `dist` |
| Node version | definida por `.node-version` (`22.24.0`) |

Crie o projeto no painel ou via CLI:

```bash
npx wrangler pages project create meu-blog-frontend --production-branch=main
```

Se o projeto tiver outro nome, configure a variável `CLOUDFLARE_PAGES_PROJECT_NAME` no GitHub. O workflow utiliza `meu-blog-frontend` como padrão.

#### Pipeline com GitHub Actions

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) executa:

- **Pull requests:** instalação das dependências, lint, testes e build, sem deploy.
- **Push na `main` e execução manual a partir da `main`:** as mesmas verificações e, se tudo passar, deploy no Cloudflare Pages.

Para executar manualmente, acesse **Actions → Deploy Cloudflare Pages → Run workflow** e selecione a branch `main`.

O deploy usa:

```bash
wrangler pages deploy dist --project-name=<projeto> --branch=main
```

Configure em **Settings → Secrets and variables → Actions**:

| Nome | Tipo | Valor |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Token com permissão **Cloudflare Pages: Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | ID da conta Cloudflare |
| `VITE_API_URL` | Variable | URL pública da API |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | Variable (opcional) | Nome do projeto no Pages; padrão `meu-blog-frontend` |

O token pode ser criado em **My Profile → API Tokens → Create Token**, usando um template com permissão de edição de Cloudflare Pages. O account ID aparece na página inicial do painel ou na URL do projeto.

#### Variáveis de build

No fluxo com GitHub Actions, as variáveis `VITE_*` são definidas no próprio workflow:

| Variável | Origem | Valor |
|---|---|---|
| `VITE_API_URL` | `vars.VITE_API_URL` | URL pública da API |
| `VITE_ENABLE_MOCK` | Workflow | `false` |

- `VITE_API_URL` é validada antes do deploy; se estiver vazia, o workflow falha com uma mensagem explícita.
- `VITE_ENABLE_MOCK` é fixada em `false`, impedindo que o mock seja publicado acidentalmente.
- O arquivo `.env.local` não é usado no CI.
- Variáveis cadastradas no painel do Pages não afetam builds executados no GitHub Actions.
- As variáveis `VITE_*` são incorporadas ao bundle; alterá-las exige um novo deploy.

#### Roteamento SPA

A aplicação usa `createBrowserRouter` e possui apenas o `index.html` na raiz do build. Nesse cenário, o Cloudflare Pages serve o `index.html` automaticamente para caminhos que não correspondem a um arquivo estático, permitindo acesso direto e recarregamento em rotas como `/login`, `/postagens` e `/postagens/:slug`.

Não adicione um `404.html` na raiz do build sem configurar o fallback: um `404.html` de nível superior desativa o comportamento automático de SPA do Pages.

#### Headers

O arquivo `public/_headers` é copiado para `dist` e aplica:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` restritiva
- Cache imutável de um ano para `/assets/*`

#### Deploy manual via CLI

O pipeline é o fluxo padrão, mas o deploy também pode ser feito manualmente:

```bash
npx wrangler login
npm run build
npx wrangler pages deploy dist --project-name=meu-blog-frontend
```

O nome do projeto deve corresponder ao projeto criado no painel do Cloudflare.

#### Integração com o back-end

Quando a API real estiver publicada, o back-end Spring Boot deve:

- Permitir exatamente as origens do front-end, incluindo o domínio de produção e, se previews forem habilitados, os domínios correspondentes.
- Responder com `Access-Control-Allow-Credentials: true`.
- Configurar cookies de refresh com `Secure` e `SameSite` adequado quando front-end e API estiverem em origens diferentes.
- Manter a validação de autenticação, permissões e proteção CSRF no servidor.

Caso previews sejam adicionados ao pipeline, os domínios mudam a cada deploy; restrinja o acesso à API por padrão de subdomínio ou utilize um domínio fixo de staging.

#### Checklist de publicação

- [ ] Projeto do Pages criado como **Direct Upload**
- [ ] Secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` configurados
- [ ] Variable `VITE_API_URL` configurada no GitHub Actions
- [ ] `VITE_ENABLE_MOCK=false` no workflow
- [ ] Node fixado em `22.24.0`
- [ ] Workflow executou lint, testes e build com sucesso
- [ ] Deploy automático da `main` concluído
- [ ] Acesso direto a `/login` e `/postagens/:slug` validado
- [ ] Headers e cache verificados no domínio publicado
- [ ] CORS e cookies validados com a API real

## Documentação

| Documento | Descrição |
|---|---|
| [`docs/01-architecture.md`](docs/01-architecture.md) | Arquitetura, organização de pastas e fluxo de dados |
| [`docs/02-tech-stack.md`](docs/02-tech-stack.md) | Tecnologias, dependências e variáveis de ambiente |
| [`docs/03-design-system.md`](docs/03-design-system.md) | Cores, tipografia, componentes e temas |
| [`AGENTS.md`](AGENTS.md) | Diretrizes de desenvolvimento e padrões do projeto |

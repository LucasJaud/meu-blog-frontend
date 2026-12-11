# Stack Tecnológica

## 1. Base da aplicação

| Tecnologia | Responsabilidade |
|---|---|
| React | Construção da interface |
| TypeScript | Tipagem estática |
| Vite | Desenvolvimento e build |
| Tailwind CSS | Estilização |
| shadcn/ui | Componentes de interface |
| Lucide React | Ícones |

## 2. Navegação e dados

| Tecnologia | Responsabilidade |
|---|---|
| React Router | Roteamento |
| TanStack Query | Cache e requisições assíncronas |
| Fetch API | Comunicação HTTP nativa do navegador |

O cliente HTTP é baseado na Fetch API nativa, sem dependências externas, e fica centralizado em `src/services`:

- `http.ts`: primitivas de requisição (URL base, `credentials: "include"`, JSON, `ApiError`);
- `csrf.ts`: bootstrap e cache do token CSRF;
- `api.ts`: `Authorization`, header `X-XSRF-TOKEN` em métodos mutáveis, retry de `401` (refresh) e de `403` (CSRF).

## 3. Formulários e validação

| Tecnologia | Responsabilidade |
|---|---|
| React Hook Form | Gerenciamento de formulários |
| Zod | Validação de dados e schemas |

## 4. Conteúdo das postagens

| Tecnologia | Responsabilidade |
|---|---|
| React Markdown | Renderização de Markdown |
| remark-gfm | Suporte a recursos do GitHub Flavored Markdown |
| Shiki | Destaque de sintaxe em blocos de código |

O conteúdo Markdown deve ser tratado como conteúdo não confiável. Não renderizar HTML arbitrário sem sanitização adequada.

## 5. Testes e qualidade

| Tecnologia | Responsabilidade |
|---|---|
| Vitest | Testes unitários |
| React Testing Library | Testes de componentes |
| Playwright | Testes end-to-end |
| ESLint | Análise estática |
| Prettier | Formatação |

## 6. Autenticação

- JWT para autenticação da aplicação.
- Access token mantido em memória.
- Refresh token em cookie HttpOnly.
- Google OAuth 2.0 com OpenID Connect para login social.
- Login próprio com credenciais, caso habilitado no back-end.

O Google é utilizado para confirmar a identidade do usuário. A aplicação continua utilizando sua própria autenticação e suas próprias permissões.

Fluxo do login social:

1. O front-end redireciona o navegador para `${VITE_API_URL}/oauth2/authorization/google`.
2. O back-end conclui o fluxo com o Google e redireciona para `${FRONT_URL}/oauth/callback#token=<jwt>`.
3. A página `/oauth/callback` lê o token, remove-o da URL, guarda-o em memória e monta a sessão a partir dos claims `sub`, `name` e `role`.
4. Se já existir uma conta com o e-mail, o back-end redireciona para `${FRONT_URL}/oauth/callback?error=username_already_exists`.
5. Outras falhas do OAuth são redirecionadas para `${FRONT_URL}/oauth/failure?reason=oauth_failed`.
6. O front-end mapeia os códigos de erro para mensagens específicas e usa uma mensagem genérica como fallback.

O front-end não valida a assinatura do JWT; a autorização definitiva é sempre realizada pelo back-end.

## 7. Hospedagem planejada

| Componente | Hospedagem |
|---|---|
| Front-end | Cloudflare Pages (Direct Upload) |
| Back-end | Oracle Cloud VM |
| Banco de dados | PostgreSQL em container na VM inicialmente |
| Proxy reverso | Nginx |
| Containers | Docker Compose |
| Deploy | GitHub Actions |

O deploy do front-end é automatizado pelo workflow `.github/workflows/deploy.yml`, que executa lint, testes e build antes de publicar em Cloudflare Pages.

Essa arquitetura é uma proposta inicial de baixo custo. Deve incluir backups externos do banco e monitoramento da disponibilidade.

## 8. Variáveis de ambiente

Exemplo de variáveis públicas:

```env
VITE_API_URL=https://api.seudominio.com
VITE_ENABLE_MOCK=false
```

Variáveis com prefixo `VITE_` são incorporadas ao código entregue ao navegador. Nunca colocar senhas, chaves privadas, client secrets ou tokens secretos nelas.

### Back-end simulado (mock)

`VITE_ENABLE_MOCK=true` ativa um back-end simulado em memória, útil para desenvolver e testar o login enquanto a API real não está disponível. O mock fica restrito ao ambiente de desenvolvimento local e não deve ser habilitado em produção.

Contas disponíveis (senha `mock123`):

| Papel | E-mail |
|---|---|
| Owner | `lucas@dev.blog` |
| Admin | `admin@dev.blog` |
| Visitante | `visitor@dev.blog` |

Com o mock desabilitado, o login usa a API real em `POST /api/v1/auth/login`, enviando `username` e `password` e recebendo o access token JWT. O servidor de desenvolvimento usa a porta `5173` com `strictPort`, que deve corresponder ao `FRONT_URL` configurado no back-end.

## 9. Critérios para adicionar dependências

Antes de adicionar uma biblioteca:

1. Verificar se a funcionalidade já existe na stack.
2. Avaliar manutenção e documentação.
3. Avaliar impacto no tamanho do bundle.
4. Evitar dependências redundantes.
5. Justificar a necessidade no contexto do projeto.
# Integração de Postagens e Categorias

## 1. Contrato consumido

O front consome as rotas já expostas pelo `blog-api`:

| Método | Rota | Autenticação | Uso no front |
|---|---|---|---|
| `GET` | `/api/v1/posts` | pública | Home e listagem |
| `GET` | `/api/v1/posts/{slug}` | pública | Detalhe da postagem |
| `POST` | `/api/v1/posts` | `OWNER`/`ADMIN` | Criação de postagem |
| `GET` | `/api/v1/category` | pública | Select de categorias (filtros, criação e gestão) |
| `POST` | `/api/v1/category` | `OWNER`/`ADMIN` | Criação inline/gestão |
| `DELETE` | `/api/v1/category/{id}` | `OWNER`/`ADMIN` | Gestão de categorias |

### Listagem

`GET /api/v1/posts` recebe `page` (base 0), `size`, `sort=createdAt,desc`, `tag` e `category`.
A resposta é uma `Page` do Spring (`content`, `totalElements`, `totalPages`, `number`,
`size`, `first`, `last`). Paginação e filtros são **server-side**, com uma query do
TanStack Query por combinação de filtros.

### PostDTO

```json
{
  "id": 1,
  "slug": "meu-post",
  "title": "Meu post",
  "content": "Conteúdo com #hashtags",
  "category": { "id": 1, "name": "java" },
  "createdAt": "2026-12-17T12:00:00Z",
  "updatedAt": "2026-12-17T12:00:00Z"
}
```

O back-end gera `slug` único a partir do título na criação. O front:

- usa `slug` na rota `/postagens/:slug` e no detalhe;
- deriva resumo e tempo estimado de leitura a partir de `content`;
- não extrai nem exibe tags: elas ficam apenas no `content` e são usadas pelo
  back-end para o filtro `tag`;
- exibe o conteúdo com `react-markdown` + `remark-gfm`;
- usa `createdAt` formatado em `pt-BR`.

### Detalhe

`GET /api/v1/posts/{slug}` retorna `PostDTO` ou `404`. O front trata `404` como
“Postagem não encontrada”.

### Criação de postagem

```json
POST /api/v1/posts
{ "title": "...", "content": "...", "category": "java" }
```

A categoria precisa existir previamente. O front normaliza o nome criado para minúsculas
na criação inline. Tags são extraídas pelo back-end a partir de `#hashtags` no conteúdo
e usadas apenas para filtrar postagens; o front não as extrai nem exibe.

## 2. Decisões de interface

- Botões de criar postagem e gerenciar categorias aparecem para `OWNER` e `ADMIN`
  (`canManagePosts`).
- O filtro de categoria usa um dropdown alimentado por `GET /api/v1/category`;
  o filtro de tag permanece como campo de texto.
- A home usa as 4 postagens mais recentes: a primeira como destaque e as 3 seguintes
  como recentes.
- O campo de imagem de capa foi removido do formulário de criação (sem suporte no back-end).
- Cadastro envia o e-mail no campo `username` da API; login continua exclusivamente por e-mail.
- `ApiError` lê `message`, `msg`, `reason` e `detail`, além de corpo textual.

## 3. Rate limit e tratamento de `429`

O `blog-api` limita requisições por IP em dois grupos: `/api/v1/auth/**`
(`5/min` em dev, `10/min` em prod) e demais rotas (`10/min` em dev, `30/min`
em prod). Ao exceder, responde `429` com `Retry-After` em segundos (exposto via
CORS) e corpo `{ "message": "Limite de requisições excedido!" }`.

Comportamento do front:

- `ApiError` captura `Retry-After` em `retryAfterSeconds` e troca o corpo por
  uma mensagem amigável com o tempo de espera; sem o header, usa um padrão.
- `QueryClient` não repete erros `4xx` (`shouldRetryQuery`), evitando consumir
  mais cota com retries inúteis; apenas falhas de rede/`5xx` têm uma tentativa extra.
- Formulários de login, cadastro, criação de postagem e gestão de categorias
  usam `useRateLimitCooldown`: exibem a mensagem, desabilitam a ação e mostram
  contagem regressiva baseada no `Retry-After` (padrão de 60s sem o header).
- Erros de consulta (listagens, categorias e detalhe) exibem a mensagem da API
  quando disponível.
- `api.ts` só busca o token CSRF em métodos mutáveis **sem** access token: o
  back-end dispensa CSRF em requisições `Bearer`, e evitar esse bootstrap
  preserva a cota do grupo de autenticação.

## 4. Pendências de back-end (fora do escopo do front)

- Normalizar busca e duplicidade de categoria (criação grava minúsculo, busca é case-sensitive).
- Tratamento de `DELETE /category/{id}` quando há postagens vinculadas.
- Documentar as rotas de postagens e categorias em `docs/rotas.md` do back-end.
- `createUniqueSlug` consulta `existsBySlug` antes do insert sem tratamento de corrida;
  criações simultâneas com o mesmo título podem falhar no índice único.

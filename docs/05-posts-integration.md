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

## 3. Pendências de back-end (fora do escopo do front)

- Normalizar busca e duplicidade de categoria (criação grava minúsculo, busca é case-sensitive).
- Tratamento de `DELETE /category/{id}` quando há postagens vinculadas.
- Documentar as rotas de postagens e categorias em `docs/rotas.md` do back-end.
- `createUniqueSlug` consulta `existsBySlug` antes do insert sem tratamento de corrida;
  criações simultâneas com o mesmo título podem falhar no índice único.

# Autenticação: access token em memória + refresh token no Postgres

Documento de design da estratégia de sessão escolhida (opção A). Define o modelo de dados, o contrato da API, a política de rotação e como o front-end deve restaurar a sessão após um reload.

## 1. Objetivo e escopo

**Problema:** o access token vive apenas em memória (`src/features/auth/services/access-token.ts`). Qualquer reload — inclusive os disparados pelo Vite ao salvar um arquivo — descarta o token e o estado do `AuthProvider`, e o usuário aparece deslogado mesmo com o token ainda válido.

**Objetivo:** permitir que a sessão seja restaurada após reload, sem armazenar tokens em `localStorage`/`sessionStorage`, mantendo o access token de curta duração em memória.

**Escopo:**

- Refresh token opaco, com hash persistido no Postgres.
- Endpoints de refresh e logout.
- Bootstrap de sessão no front-end e renovação transparente em respostas 401.
- Rotação de refresh token com detecção de reuso.

**Fora do escopo:**

- Spring Session JDBC / sessão server-side (alternativa B, descartada).
- Persistir o access token em qualquer storage do navegador.
- Gerenciamento de sessões por dispositivo na interface (pode vir depois).
- Alterar a forma como as permissões são validadas: continuam no back-end.

## 2. Arquitetura escolhida

```
┌────────────┐   1. login / oauth    ┌──────────────┐
│  Navegador │ ────────────────────► │  Spring Boot │
│            │ ◄──────────────────── │              │
│            │  access JWT (JSON)     │              │
│            │  refresh (cookie)      │      │       │
│            │                        │      ▼       │
│            │   2. reload            │  ┌────────┐  │
│            │ ── POST /auth/refresh ─┼─►│Postgres│  │
│            │ ◄── novo access JWT ───┼──│ hashes │  │
└────────────┘                        └────────┘  │
                                      └──────────────┘
```

- O **access token** continua em memória e é enviado no header `Authorization`.
- O **refresh token** fica em cookie `HttpOnly`; o front nunca o lê.
- Em cada refresh, o token é rotacionado: o antigo é invalidado e um novo hash é gravado no Postgres.
- O banco guarda **apenas o hash** do refresh token, nunca o valor em claro.

## 2.1 Análise do back-end atual (`blog-api`)

O back-end já implementou refresh token persistido no Postgres (commit `e0dee7a`):

- tabela `tb_refresh_tokens` com hash SHA-256, usuário, `expires_at`, `created_at` e `revoked_at`;
- `POST /api/v1/auth/refresh` e `POST /api/v1/auth/logout`;
- rotação: o token apresentado é revogado e um novo é emitido;
- reuso de token revogado revoga todas as sessões ativas do usuário;
- TTL padrão de 7 dias (`jwt.refresh-expiration-ms`, default `604800000`);
- testes unitários e de integração (`AuthControllerTest`, `RefreshTokenServiceTest`, `RefreshTokenRepositoryTest`, `SecurityFilterChainTest`).

### Estado atual da integração (implementado)

O back-end já expõe o contrato consumido por este front:

| Item | Estado |
|---|---|
| Transporte do refresh | cookie `HttpOnly` (`Path=/api/v1/auth`); `Secure` + `SameSite=None` em prod, `Secure=false` + `SameSite=Lax` em dev |
| Corpo do login/refresh | apenas `{ accessToken, tokenType, expiresInSeconds }`; o refresh não aparece em JSON nem na URL |
| Rotação e reuso | rotação a cada refresh, com janela de graça e detecção de reuso |
| OAuth | cookie de refresh definido antes do redirect; hash contém apenas `#token=<jwt>` |
| Logout | revoga o refresh e limpa o cookie; idempotente (`204`) |
| CSRF | cookie `XSRF-TOKEN` + header `X-XSRF-TOKEN`; bootstrap em `GET /api/v1/auth/csrf` |

Checklist do back-end concluído:

- [x] Componente único para montar/limpar o cookie (`RefreshTokenCookie`).
- [x] `POST /login` e `POST /refresh` definem `Set-Cookie`; `AuthResponse` não expõe `refreshToken`.
- [x] Handler de sucesso do OAuth define o cookie antes do redirect e remove o refresh do hash.
- [x] `POST /refresh` lê o cookie; sem cookie → `401`.
- [x] `POST /logout` revoga e limpa o cookie; idempotente e `204`.
- [x] Janela de graça na rotação.
- [x] Token CSRF exposto ao SPA via `GET /api/v1/auth/csrf`.
- [x] Testes MockMvc verificando `Set-Cookie`, ausência de `refreshToken` no JSON, `401` sem cookie e validação de CSRF.

Pendências do back-end (não bloqueiam o front):

- Job de limpeza de tokens expirados/revogados.
- Índice por `expires_at`.

## 3. Tokens

### 3.1 Access token (JWT)

- Formato: JWT assinado pelo back-end.
- Validade: `3600s` (1 hora), conforme o login atual.
- Claims usados pela interface: `sub` (e-mail), `name`, `role` (`ADMIN`/`OWNER`/`VISITOR`), `iat`, `exp`.
- Claims recomendados a adicionar: `iss`, `aud`, `jti`.
- A interface lê os claims apenas para exibição; a validação é do back-end (`src/features/auth/services/jwt.ts`).

### 3.2 Refresh token (opaco)

- 32 bytes aleatórios de um CSPRNG (`SecureRandom`), codificados em Base64 URL sem padding (~43 caracteres).
- Persistido no banco como `SHA-256(token)` em hexadecimal.
- Deve trafegar apenas no cookie; hoje o back-end ainda devolve no corpo e na URL (seção 2.1).
- Tempo de vida atual no back-end: **7 dias** (`jwt.refresh-expiration-ms`, default `604800000`).
- Recomendação: **14 dias deslizantes** com **limite absoluto de 90 dias por família**.
- Um `family_id` agrupa a cadeia de rotações de um mesmo login/dispositivo; ainda não existe no back-end.

## 4. Modelo de dados

Migration Flyway (exemplo: `V3__create_refresh_tokens.sql`):

```sql
CREATE TABLE refresh_tokens (
    id             uuid PRIMARY KEY,
    user_id        uuid NOT NULL,
    token_hash     text NOT NULL,
    family_id      uuid NOT NULL,
    replaced_by    uuid REFERENCES refresh_tokens (id) ON DELETE SET NULL,
    expires_at     timestamptz NOT NULL,
    rotated_at     timestamptz,
    revoked_at     timestamptz,
    revoked_reason text,
    created_at     timestamptz NOT NULL DEFAULT now(),
    user_agent     text,
    ip             inet,
    CONSTRAINT refresh_tokens_hash_unique UNIQUE (token_hash)
);

CREATE INDEX refresh_tokens_user_id_idx ON refresh_tokens (user_id);
CREATE INDEX refresh_tokens_family_id_idx ON refresh_tokens (family_id);
CREATE INDEX refresh_tokens_expires_at_idx ON refresh_tokens (expires_at);

ALTER TABLE refresh_tokens
    ADD CONSTRAINT refresh_tokens_user_fk
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;
```

Observações:

- `token_hash` é único: a busca por token é um `SELECT`/`UPDATE` por hash, sem comparação em memória.
- `replaced_by` permite rastrear a cadeia de rotação e investigar reuso.
- `revoked_reason`: `logout`, `rotated`, `reuse_detected`, `password_changed`, `admin_revoked`.
- O `ON DELETE CASCADE` do usuário remove as sessões junto com a conta.
- A tabela de usuários acima é a existente no back-end; o nome real deve ser ajustado.

## 5. Contrato da API

Os caminhos são uma **proposta** alinhada ao prefixo já usado (`POST /api/v1/auth/login`). Devem ser confirmados no back-end antes da implementação.

Formato de erro sugerido (compatível com `ApiError` do front, que lê `message`):

```json
{ "code": "invalid_refresh_token", "message": "Sessão expirada ou inválida." }
```

### 5.1 `POST /api/v1/auth/login` (alterado)

Requisição (sem mudança):

```json
{ "username": "lucas@dev.blog", "password": "..." }
```

Resposta `200` (sem mudança) + cookie de refresh:

```json
{ "accessToken": "<jwt>", "tokenType": "Bearer", "expiresInSeconds": 3600 }
```

```
Set-Cookie: refresh_token=<opaco>; HttpOnly; Path=/api/v1/auth; Max-Age=1209600; SameSite=Lax; Secure
```

- `Secure` obrigatório fora de `localhost`.
- `SameSite=Lax` cobre o retorno do OAuth (navegação top-level) e o uso same-site local.
- Se o front e a API estiverem em sites diferentes em produção, será necessário `SameSite=None; Secure` **e** proteção CSRF explícita (ver seção 7).

### 5.2 `POST /api/v1/auth/refresh`

- Sem corpo. O cookie é a credencial.
- Sucesso `200`:

```json
{ "accessToken": "<novo jwt>", "tokenType": "Bearer", "expiresInSeconds": 3600 }
```

```
Set-Cookie: refresh_token=<novo opaco>; HttpOnly; Path=/api/v1/auth; Max-Age=1209600; SameSite=Lax; Secure
```

- Falha `401` com `code: "invalid_refresh_token"`. O front trata como sessão anônima.
- Independe do access token: refresh é permitido mesmo com access expirado ausente.
- Deve ser idempotente do ponto de vista do cliente: duas chamadas concorrentes não podem derrubar a sessão (ver seção 6).

### 5.3 `POST /api/v1/auth/logout`

- Sem corpo. Revoga a família do refresh apresentado e limpa o cookie.
- Resposta `204`, sempre — mesmo se o cookie estiver ausente ou inválido (idempotente).
- Não exige access token válido.

```
Set-Cookie: refresh_token=; HttpOnly; Path=/api/v1/auth; Max-Age=0; SameSite=Lax; Secure
```

### 5.4 OAuth com Google (alterado no back-end)

Hoje o back-end redireciona para `${FRONT_URL}/oauth/callback#token=<jwt>`. Para que o login social também sobreviva a reload:

- No sucesso do OAuth, o back-end **deve definir o cookie de refresh** antes do redirect.
- O hash do refresh deve ser persistido exatamente como no login por senha.
- O redirect com token no hash pode ser mantido (o front continua funcionando); a remoção do token da URL segue como está em `oauth-callback-page.tsx`.

Sem essa alteração, usuários logados via Google continuarão sendo deslogados a cada reload, mesmo com o refresh implementado para o login por senha.

## 6. Rotação e detecção de reuso

Regras:

1. Cada refresh bem-sucedido emite um novo token e invalida o apresentado (`rotated_at`).
2. O token rotacionado permanece aceito por uma **janela de graça de 30s**. Dentro dela, ele emite um access token mas **não** rotaciona de novo. Isso evita que abas abertas em paralelo derrubem a sessão.
3. Fora da janela, o token rotacionado é considerado revogado.
4. Apresentar um token revogado/inexistente dispara **detecção de reuso**:
   - revogar toda a família (`family_id`);
   - registrar evento de segurança (`reuse_detected`);
   - responder `401`.
5. A família expira no limite absoluto (90 dias) ou ao fazer logout/senha alterada.

Implementação transacional sugerida:

```sql
UPDATE refresh_tokens
SET rotated_at = now()
WHERE token_hash = :hash
  AND revoked_at IS NULL
  AND expires_at > now()
  AND (rotated_at IS NULL OR rotated_at > now() - interval '30 seconds')
RETURNING id, user_id, family_id;
```

- Se a `UPDATE` retornar linha: inserir o novo token, marcar `replaced_by` no antigo e emitir o cookie.
- Se não retornar: consultar o token para distinguir "não existe" de "rotacionado/expirado/revogado". Se existir e estiver revogado, revogar a família.
- Tudo em uma única transação (`@Transactional`).
- Rotação concorrente do mesmo token deve ser serializada pela própria `UPDATE` condicional.

## 7. Cookie, CORS e CSRF

- `HttpOnly`: o JavaScript não lê o refresh token.
- `Secure`: obrigatório fora de desenvolvimento.
- `SameSite=Lax`: suficiente quando front e API compartilham o mesmo site. Lembre que **portas não mudam o site**: `localhost:5173` e `localhost:8080` são same-site, então funciona localmente.
- `Path=/api/v1/auth`: reduz o envio do cookie a endpoints de autenticação.
- `Max-Age`: igual ao tempo de vida do refresh.
- `Domain`: omitir (host-only) é o padrão mais seguro.
- CORS: `Access-Control-Allow-Origin` deve ser a origem exata do front (`FRONT_URL`), com `Access-Control-Allow-Credentials: true`. O `api.ts` já envia `credentials: "include"`.
- Se em produção front e API ficarem em sites distintos (ex.: `blog.com` e `api.outrodominio.com`), o refresh usa `SameSite=None; Secure` e a proteção CSRF abaixo é obrigatória.
- Retornar `Cache-Control: no-store` nas respostas de autenticação.

### 7.1 CSRF (implementado)

- O back-end usa `CookieCsrfTokenRepository` com cookie `XSRF-TOKEN` legível por JavaScript e exige o header `X-XSRF-TOKEN` em `POST`/`PUT`/`PATCH`/`DELETE` sem `Authorization: Bearer`.
- `GET /api/v1/auth/csrf` (pública) devolve `{ headerName, token }` e materializa o cookie. O front usa essa rota como bootstrap: assim funciona também quando o cookie não é legível via `document.cookie` (front e API em sites diferentes).
- `src/services/csrf.ts` guarda o token em memória e faz uma única busca por sessão (`ensureCsrfToken`, single-flight).
- `src/services/api.ts` injeta o header em métodos mutáveis sem access token (com `Authorization: Bearer` o back-end dispensa CSRF) e, se receber `403` de CSRF, descarta o token, busca outro e repete a requisição **uma vez**.
- O token CSRF não é um segredo de sessão: fica em memória junto com o access token e é descartado no logout.

## 8. Integração no front-end

Nenhum token vai para storage. O que muda é o ciclo de vida da sessão.

### 8.1 Arquivos e responsabilidades

| Arquivo | Responsabilidade |
|---|---|
| `src/services/http.ts` | Primitivas HTTP: URL base, `credentials: "include"`, JSON, `ApiError` (inclui `Retry-After` em `429`) |
| `src/services/csrf.ts` | Dono do token CSRF em memória, com bootstrap single-flight |
| `src/services/api.ts` | Header `Authorization`, header CSRF em métodos mutáveis sem Bearer, retry de `401` (refresh) e de `403` (CSRF) |
| `src/features/auth/services/access-token.ts` | Access token em memória (sem mudança) |
| `src/features/auth/services/session-refresh.ts` | Refresh single-flight a partir do cookie; monta o usuário pelos claims |
| `src/features/auth/services/auth-service.ts` | `login()`, `refresh()` e `logout()` (best effort) |
| `src/features/auth/services/jwt.ts` | Decodifica claims para montar o `AuthUser` (sem mudança) |
| `src/features/auth/context/auth-context.ts` | Expõe `isBootstrapping: boolean` |
| `src/features/auth/context/auth-provider.tsx` | Bootstrap no mount; logout que limpa o estado e chama a API |
| `src/app/providers/router.tsx` | Sem mudança; não há rotas protegidas ainda |
| `src/features/auth/services/mock-auth.ts` | Sem mudança; bootstrap é ignorado no modo mock |

### 8.2 Bootstrap

No `AuthProvider`, ao montar:

1. Se `env.isMockEnabled`, pular (não há cookie).
2. Chamar `authService.refresh()`.
3. Sucesso: `setAccessToken` + montar usuário a partir dos claims e marcar `isBootstrapping = false`.
4. `401`: permanecer anônimo, sem mensagem de erro.
5. Falha de rede: permanecer anônimo; opcionalmente expor um estado de "tentar novamente".
6. Ignorar resposta se o componente desmontou (`flag`/`AbortController`).

Enquanto `isBootstrapping` for `true`, a interface deve renderizar um estado de carregamento em vez de redirecionar rotas protegidas para `/login`, para evitar o "pisca-deslogado" no reload.

### 8.3 Renovação transparente em 401

- `api.ts` detecta `401` em requisições autenticadas (exceto `/auth/login`, `/auth/refresh` e `/auth/logout`).
- Chama um refresh único compartilhado (`session-refresh.ts`), para que N requisições concorrentes gerem **um** refresh.
- Em sucesso, repete a requisição original **uma única vez**.
- Em falha, limpa o access token, notifica o `AuthProvider` (callback registrado ou evento) e mantém o usuário anônimo.
- Evitar dependência circular: `api.ts` não deve importar o `AuthProvider`; o provider registra um handler/`refresh` em um módulo de sessão.

### 8.4 Logout

- Chamar `POST /api/v1/auth/logout` (best effort).
- Limpar o access token e o usuário **independentemente** do resultado da chamada.
- Um `logout` que não chega ao servidor deixa o cookie válido; a próxima inicialização pode restaurar a sessão. Por isso o endpoint deve ser confiável e o front deve limpar o estado local sempre.

### 8.5 Múltiplas abas

- Cada aba faz seu próprio bootstrap com o mesmo cookie. Com a janela de graça de 30s, refreshes simultâneos não revogam a família.
- Sincronização em tempo real entre abas (BroadcastChannel) é opcional e pode ficar para depois.

## 9. Segurança

- Guardar somente o hash SHA-256 do refresh; nunca o valor em claro.
- Token gerado com CSPRNG; nunca derivado de dados do usuário.
- Não registrar tokens em logs, traces ou mensagens de erro.
- Revogar todas as sessões do usuário ao trocar senha e ao excluir a conta (cascade).
- Considerar revogar ao mudar papel para papéis mais restritivos, se a janela de 1h do access for inaceitável.
- Rate limiting no refresh (por IP e por usuário) para conter abuso.
- HTTPS obrigatório; `Secure` no cookie.
- Detecção de reuso gera evento auditável (sem dados sensíveis).
- Validade absoluta da família evita sessões eternas.

## 10. Operação

- Job diário para remover tokens expirados/revogados há mais de 7 dias.
- Métricas: refresh por sucesso/falha, reusos detectados, sessões ativas por usuário.
- Alerta para picos de `invalid_refresh_token` ou `reuse_detected`.
- Índices da seção 4 cobrem as consultas por hash, usuário e família.

## 11. Testes

**Back-end**

- Unitários: geração do token (tamanho/entropia) e hash determinístico.
- Integração (Testcontainers + Postgres + MockMvc):
  - login grava hash e define cookie;
  - refresh rotaciona, marca `replaced_by` e define novo cookie;
  - token expirado → 401;
  - reuso de token rotacionado fora da graça → 401 e família revogada;
  - reuso dentro da graça → 200 sem rotação;
  - duas chamadas concorrentes → uma rotaciona e a outra continua válida;
  - logout revoga família e limpa cookie;
  - OAuth define cookie no redirect de sucesso.

**Front-end**

- `auth-service.refresh()`: sucesso, 401 e erro de rede.
- `AuthProvider`: bootstrap restaura sessão; bootstrap 401 mantém anônimo; `isBootstrapping` controla a UI.
- `api.ts`: 401 dispara um único refresh para requisições concorrentes; repete a original; falha limpa a sessão.
- Playwright: login → reload → continua logado; logout → reload → continua anônimo; login via OAuth → reload → continua logado.

## 12. Rollout

1. **Back-end:** migration, entidade/repositório, serviço de refresh, login passa a definir cookie, OAuth define cookie, logout.
2. **Front-end:** bootstrap + `isBootstrapping` (só funciona depois do passo 1).
3. **Front-end:** retry transparente em 401.
4. **Operação:** job de limpeza, métricas e alerta de reuso.
5. **Documentação:** atualizar `README.md` e `docs/02-tech-stack.md` com o contrato final.

## 13. Questões em aberto

- TTL atual é de 7 dias; manter esse valor ou adotar 14 dias deslizantes com teto de 90 dias?
- O refresh deve retornar `user` no corpo ou o front continua decodificando o JWT?
- Em produção, front e API estão no mesmo site? Se não, confirmar `SameSite=None; Secure` e o fluxo CSRF por header (já suportado).
- Desejo de listar/revogar sessões por dispositivo (tela de segurança).
- Revogar sessões ao trocar papel, além de senha?

## 14. Critérios de aceite

- [ ] Após reload (F5 ou HMR), o usuário continua autenticado enquanto o refresh for válido.
- [ ] Nenhum token é persistido em `localStorage`/`sessionStorage`.
- [ ] Refresh token nunca aparece em respostas JSON, logs ou na URL.
- [ ] Rotação invalida o token anterior e detecta reuso revogando a família.
- [ ] Reload em `/admin` não redireciona para `/login` durante o bootstrap.
- [ ] Logout limpa o estado local e revoga o cookie/sessão no servidor.
- [ ] Login via Google também sobrevive a reload.
- [ ] Requisições concorrentes com access expirado geram apenas um refresh.

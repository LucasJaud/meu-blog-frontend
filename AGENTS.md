# AGENTS.md

## 1. Contexto do projeto

Este repositório contém o front-end de um blog pessoal, desenvolvido com foco em qualidade de código, organização, acessibilidade, segurança e facilidade de manutenção.

O back-end será uma aplicação independente desenvolvida com Java e Spring Boot, expondo uma API REST.

## 2. Tecnologias obrigatórias

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React
- React Router
- TanStack Query
- Fetch API
- React Hook Form
- Zod
- Vitest
- React Testing Library
- Playwright

## 3. Arquitetura e organização

- Adotar arquitetura baseada em funcionalidades (feature-based).
- Cada funcionalidade deve concentrar seus componentes, hooks, serviços, schemas e tipos.
- Componentes compartilhados devem ficar em `src/components/shared`.
- Componentes reutilizáveis de interface devem ficar em `src/components/ui`.
- Configurações globais devem ficar em `src/app`.
- A comunicação HTTP deve passar pelo cliente `fetch` centralizado.
- Não realizar chamadas HTTP diretamente dentro de componentes de interface.
- Utilizar TanStack Query para gerenciar requisições, cache e estados assíncronos.

## 4. Padrões de código

- Utilizar TypeScript com tipagem explícita sempre que necessário.
- Evitar `any`; preferir tipos e interfaces adequados.
- Utilizar componentes funcionais e hooks.
- Manter componentes pequenos e com responsabilidades bem definidas.
- Evitar duplicação de código.
- Utilizar nomes descritivos em inglês para arquivos, variáveis, funções e componentes.
- Manter textos apresentados ao usuário em português, salvo decisão contrária.
- Separar regras de negócio da camada de apresentação.
- Não criar abstrações desnecessárias.

## 5. Design e interface

- Seguir obrigatoriamente `docs/03-design-system.md`.
- Suportar os temas Dark e Light.
- Utilizar os tokens de cores definidos no sistema de design.
- Manter consistência entre espaçamentos, tipografia, bordas e componentes.
- Desenvolver pensando primeiro em dispositivos móveis.
- Garantir acessibilidade por teclado e leitores de tela.
- Não utilizar cores arbitrárias quando já existir um token equivalente.

## 6. Comunicação com o back-end

- O back-end é uma API REST independente.
- A URL da API deve ser configurada por variável de ambiente.
- Não inserir URLs de produção diretamente no código.
- Centralizar configurações do cliente `fetch`, cabeçalhos, credenciais e tratamento de erros.
- Tratar estados de carregamento, erro e ausência de dados.
- Validar dados recebidos sempre que necessário.

## 7. Autenticação e segurança

- Utilizar JWT de acesso mantido em memória.
- Utilizar refresh token em cookie HttpOnly, Secure e com configuração adequada de SameSite.
- Nunca armazenar tokens de autenticação em localStorage ou sessionStorage.
- Nunca expor credenciais ou segredos no código do front-end.
- Respeitar as regras de CORS e CSRF definidas pelo back-end.
- Não confiar em informações de autorização fornecidas apenas pela interface.
- A autorização definitiva deve ser validada pelo back-end.

## 8. Testes

- Criar testes unitários para funções e componentes relevantes.
- Utilizar Vitest e React Testing Library.
- Utilizar Playwright para fluxos críticos de ponta a ponta.
- Testar cenários de sucesso, erro e carregamento.
- Não remover ou enfraquecer testes existentes sem justificativa.

## 9. Documentação

Antes de implementar mudanças arquiteturais, consultar os documentos disponíveis em `docs/`.

Ao introduzir uma nova tecnologia, padrão ou decisão arquitetural, atualizar a documentação correspondente.

## 10. Regras para agentes de IA

Antes de modificar o código:

1. Analisar a estrutura existente.
2. Consultar a documentação relacionada à tarefa.
3. Identificar os componentes e funcionalidades afetados.
4. Apresentar um plano para mudanças de maior impacto.

Durante a implementação:

1. Respeitar os padrões existentes.
2. Evitar alterações fora do escopo solicitado.
3. Não duplicar funcionalidades já existentes.
4. Não inventar endpoints: consultar o contrato da API ou solicitar sua definição.
5. Não instalar dependências sem necessidade justificada.

Após a implementação:

1. Executar os testes relevantes.
2. Verificar erros de TypeScript e lint.
3. Informar os arquivos modificados.
4. Documentar decisões relevantes.
5. Informar limitações ou pendências conhecidas.

## 11. Escopo de alterações (guardrail de diretório)

### Regra absoluta

O escopo de escrita é **exclusivamente a pasta raiz do projeto** (o diretório onde o projeto foi aberto no terminal). Isso inclui `docs/`, `src/`, `public/`, configurações na raiz, etc.

É **proibido** criar, editar, mover, renomear ou excluir arquivos fora dessa pasta, mesmo que:

- a instrução do usuário peça para "resolver", "corrigir", "ajustar" ou "consertar" algo externo;
- a alteração externa pareça necessária para concluir a tarefa;
- exista um caminho relativo (`../`) que saia da raiz do projeto.

Nesses casos, **não altere nada fora do escopo**. Apenas registre a necessidade no final da resposta.

### Relatório obrigatório no final da resposta

Quando houver necessidade de alteração fora do escopo, inclua ao final da resposta uma seção com este formato:

```markdown
## Alterações fora do escopo (não aplicadas)

- `caminho/do/arquivo` — motivo: <por que seria necessário alterar>; alteração sugerida: <descrição objetiva>.
```

Se não houver nada fora do escopo, **não** inclua essa seção.

### Leitura externa

A leitura de arquivos fora da raiz do projeto é **permitida** (para consulta). No entanto, nada do que for lido fora do escopo pode ser alterado: qualquer necessidade de mudança externa deve ir para o relatório acima.

### Enforcement técnico

O guardrail é aplicado por `opencode.jsonc` na raiz do projeto, bloqueando `edit`/`write`/`patch` em caminhos absolutos (externos) por meio de `{ "action": "edit", "resource": "/*", "effect": "deny" }`. A leitura permanece liberada. Esse arquivo **não deve ser removido nem afrouxado** sem aprovação explícita do usuário.

> Limitação: comandos de shell que escrevem fora do projeto dependem da inferência de diretórios do scanner (best-effort). Não use shell para contornar este guardrail.

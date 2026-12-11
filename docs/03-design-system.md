# Design System — Blog

## 1. Visão geral

O design do blog seguirá uma identidade visual Developer-Focused, inspirada em editores de código, terminais e ferramentas utilizadas no desenvolvimento de software.

O objetivo é transmitir uma identidade tecnológica, moderna e minimalista, sem comprometer a legibilidade e a experiência de leitura.

### Princípios visuais

- Interface minimalista e organizada.
- Referências visuais ao universo de desenvolvimento.
- Destaques em verde para representar elementos de tecnologia.
- Tipografia adequada para leitura de postagens técnicas.
- Componentes com bordas discretas e superfícies bem definidas.
- Responsividade para dispositivos móveis e desktops.
- Suporte completo aos temas Dark e Light.

## 2. Paleta de cores

### 2.1. Dark Theme

| Token | Cor | Aplicação |
|---|---|---|
| Background | `#0B1120` | Fundo principal |
| Surface | `#111827` | Cards e áreas de conteúdo |
| Elevated | `#172033` | Elementos elevados e menus |
| Muted | `#1F2937` | Fundos secundários |
| Foreground | `#F9FAFB` | Texto principal |
| Secondary | `#D1D5DB` | Texto secundário |
| Muted Foreground | `#9CA3AF` | Texto auxiliar |
| Border | `#374151` | Bordas e divisores |
| Primary | `#4ADE80` | Destaques e ações principais |
| Primary Hover | `#22C55E` | Hover de ações principais |
| Link | `#60A5FA` | Links |
| Warning | `#FBBF24` | Avisos |
| Danger | `#F87171` | Erros e ações destrutivas |

### 2.2. Light Theme

| Token | Cor | Aplicação |
|---|---|---|
| Background | `#F8FAFC` | Fundo principal |
| Surface | `#FFFFFF` | Cards e áreas de conteúdo |
| Elevated | `#F1F5F9` | Elementos elevados e menus |
| Muted | `#F1F5F9` | Fundos secundários |
| Foreground | `#0F172A` | Texto principal |
| Secondary | `#334155` | Texto secundário |
| Muted Foreground | `#64748B` | Texto auxiliar |
| Border | `#CBD5E1` | Bordas e divisores |
| Primary | `#15803D` | Destaques e ações principais |
| Primary Hover | `#166534` | Hover de ações principais |
| Link | `#2563EB` | Links |
| Warning | `#B45309` | Avisos |
| Danger | `#B91C1C` | Erros e ações destrutivas |

### 2.3. Overlay

| Tema | Cor | Aplicação |
|---|---|---|
| Dark | `rgb(0 0 0 / 0.6)` | Fundo de modais e diálogos |
| Light | `rgb(15 23 42 / 0.35)` | Fundo de modais e diálogos |

## 3. Tipografia

Serão utilizadas duas famílias tipográficas.

### Inter

Utilizada na maior parte da interface:

- Títulos.
- Parágrafos.
- Descrições.
- Navegação.
- Botões e formulários.

Pesos principais:

- 400: Regular.
- 500: Medium.
- 600: SemiBold.
- 700: Bold.

### JetBrains Mono

Utilizada em elementos relacionados à programação:

- Logo.
- Trechos de código.
- Blocos de código.
- Etiquetas técnicas.
- Pequenos elementos decorativos.
- Identificadores e metadados.

## 4. Hierarquia tipográfica

| Elemento | Tamanho sugerido |
|---|---|
| H1 | 40–48px |
| H2 | 30–36px |
| H3 | 22–24px |
| H4 | 18–20px |
| Body | 16px |
| Small | 14px |
| Caption | 12px |
| Code | 14px |

Os tamanhos devem ser adaptados para telas menores.

Para postagens, priorizar legibilidade e conforto de leitura, utilizando largura de conteúdo controlada e espaçamento adequado entre parágrafos.

## 5. Espaçamentos

Utilizar uma escala baseada em múltiplos de 4px.

| Token | Valor |
|---|---|
| 1 | 4px |
| 2 | 8px |
| 3 | 12px |
| 4 | 16px |
| 5 | 20px |
| 6 | 24px |
| 8 | 32px |
| 10 | 40px |
| 12 | 48px |
| 16 | 64px |
| 20 | 80px |

Evitar valores arbitrários quando um espaçamento da escala atender à necessidade.

## 6. Bordas e arredondamentos

- Cards: 8–12px.
- Inputs: 6–8px.
- Botões: 6–8px.
- Elementos circulares: 50%.
- Bordas: utilizar o token `border`.
- Separadores: bordas discretas e sem contraste excessivo.

## 7. Componentes

### 7.1. Navbar

Deve conter:

- Logo do blog.
- Links de navegação.
- Alternância de tema.
- Acesso à autenticação ou perfil.

Comportamento:

- Responsiva.
- Navegação adaptada para dispositivos móveis.
- Indicação visual da rota ativa.
- Fundo e bordas coerentes com o tema atual.

### 7.2. Hero

Deve ser o destaque da página inicial.

Elementos previstos:

- Título de apresentação.
- Descrição do blog.
- Links para postagens e apresentação do autor.
- Elementos visuais inspirados em código e terminais.

Evitar excesso de animações e efeitos decorativos.

### 7.3. Article Card

Deve apresentar:

- Título da postagem.
- Descrição resumida.
- Categoria ou tags.
- Data de publicação.
- Tempo estimado de leitura, quando disponível.

O card deve ter uma hierarquia visual clara e permitir navegação para a postagem completa.

### 7.4. Code Block

Os blocos de código devem:

- Utilizar JetBrains Mono.
- Possuir destaque de sintaxe.
- Permitir leitura em telas menores.
- Ter contraste adequado nos dois temas.
- Oferecer opção de copiar o código.

### 7.5. Botões

Variantes previstas:

- Primary.
- Secondary.
- Outline.
- Ghost.
- Destructive.

Todos devem apresentar estados de hover, focus, disabled e loading quando aplicável.

### 7.6. Inputs

Devem apresentar:

- Label.
- Placeholder quando necessário.
- Estado de foco.
- Estado de erro.
- Mensagem de validação.
- Contraste adequado.

### 7.7. Tags e Badges

Utilizados para categorias de postagens, tecnologias e classificações.

Devem ser discretos, com fundos secundários e textos legíveis.

### 7.8. Pagination

Utilizada na listagem de postagens.

Deve indicar a página atual e permitir navegação acessível por teclado.

### 7.9. Comments

A área de comentários deverá apresentar:

- Autor.
- Data.
- Conteúdo.
- Respostas, caso sejam implementadas.
- Ações disponíveis conforme as permissões do usuário.

## 8. Temas

A aplicação deve suportar:

- Dark.
- Light.
- System.

Comportamento:

1. Por padrão, utilizar a preferência do sistema operacional.
2. Permitir alteração manual pelo usuário.
3. Persistir a preferência localmente.
4. Aplicar a preferência nas próximas visitas.
5. Garantir consistência visual entre os componentes.

## 9. Responsividade

Adotar uma abordagem Mobile First.

Breakpoints de referência do Tailwind:

| Dispositivo | Breakpoint |
|---|---|
| Mobile | Até 639px |
| Tablet | 640px–767px |
| Notebook | 768px–1023px |
| Desktop | 1024px ou mais |

Os componentes devem adaptar:

- Navegação.
- Grid de postagens.
- Largura de conteúdo.
- Tamanhos tipográficos.
- Espaçamentos.
- Blocos de código.

## 10. Acessibilidade

Seguir as recomendações WCAG:

- Contraste adequado.
- Navegação por teclado.
- Estados de foco visíveis.
- Labels associados aos inputs.
- Textos alternativos para imagens relevantes.
- Elementos semânticos HTML.
- Botões com nomes acessíveis.
- Não utilizar somente cores para comunicar estados.

## 11. Animações e interações

Utilizar animações discretas:

- Transição de cores entre temas.
- Hover em botões e cards.
- Pequenas transições em menus.
- Feedback visual para interações.

Respeitar a preferência `prefers-reduced-motion`.

Evitar animações excessivas que prejudiquem a leitura ou o desempenho.

## 12. Diretrizes de implementação

- Utilizar os tokens de cores definidos neste documento.
- Evitar cores hardcoded diretamente nos componentes.
- Preferir componentes reutilizáveis.
- Utilizar Tailwind CSS para estilização.
- Utilizar shadcn/ui como base para componentes de interface quando adequado.
- Manter consistência entre Dark e Light.
- Não introduzir novos padrões visuais sem necessidade ou justificativa.
- No código, o token `Secondary` (texto) é implementado por `--secondary-foreground`; `--secondary` segue a convenção de superfície do shadcn/ui.
- O hover de ações principais utiliza o token `Primary Hover`, não uma variação de opacidade do `Primary`.

## 13. Referência visual

A identidade visual deve transmitir a sensação de um ambiente de desenvolvimento moderno, combinando:

- Minimalismo.
- Elementos inspirados em código.
- Destaques verdes.
- Superfícies discretas.
- Tipografia técnica em elementos específicos.
- Conteúdo como protagonista.

O objetivo é construir um blog pessoal de tecnologia que tenha identidade própria, sem parecer uma cópia de um editor de código ou terminal.
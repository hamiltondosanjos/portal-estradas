---
name: Estradas — portal local
description: Layout editorial baseado nos protótipos HTML fornecidos
colors:
  blue: "#002e8c"
  blueDark: "#00184d"
  blueSoft: "#eef3fc"
  yellow: "#ffcc00"
  paper: "#f4f6fa"
  ink: "#0f172a"
  muted: "#526075"
  line: "#dce2ec"
  white: "#ffffff"
typography:
  body:
    fontFamily: "'IBM Plex Sans', Arial, Helvetica, sans-serif"
    lineHeight: 1.55
  heading:
    fontFamily: "'Plus Jakarta Sans', 'IBM Plex Sans', Arial, Helvetica, sans-serif"
    fontWeight: 800
    lineHeight: 1.22
    letterSpacing: "-.025em"
rounded:
  card: ".75rem"
  control: ".5rem"
---

## Overview

**Creative North Star: "Informação para quem vive a estrada"**

O layout local de 02/12/2026 segue os HTMLs de home e matéria fornecidos pelo
usuário. Substitui a direção tipográfica provisória anterior por azul e amarelo,
logotipo oficial, fotos das notícias e hierarquia editorial compacta.
Fonte: `design-references/`, `src/styles/portal.css`, componentes e layout atuais.
A aprovação autoriza implementação local; não representa publicação em produção.

## Colors

Azul organiza marca, títulos e ações. Amarelo sinaliza seleção e participação.
Azul suave agrupa enquete e conversa; branco sustenta cartões e leitura.
Títulos sobre fotos usam branco sobre gradiente azul escuro para legibilidade.

## Typography

`Plus Jakarta Sans` (pesos 600, 700, 800) para títulos, manchetes, navegação e
ações, combinada com `IBM Plex Sans` (pesos 400, 500, 600, 700) para corpo e
interface, empacotadas localmente via `@fontsource` (zero requisições de fonte
externa). Títulos usam `text-wrap: balance`; datas, rankings, contadores e
referências numéricas usam `font-variant-numeric: tabular-nums`. Corpo de matéria
(1.0625rem, 1.82) passa a 1rem/1.8 no celular.

## Layout

Contêiner de 1280px com margens de 1.5rem; até 600px, margens de 1rem.
Mosaico em 7/5 com principal à esquerda e três matérias à direita. Feed em 2/1
com sidebar; abaixo de 900px, feed em uma coluna. Voz da Estrada em duas colunas,
empilhadas abaixo de 600px. Matéria limitada a 896px. Menu recolhível até 900px.
Inspeção de home e matéria em 320, 768, 1024 e 1440px sem overflow horizontal.

## Elevation & Depth

Superfícies planas com bordas finas e sem sombras decorativas. Imagens do mosaico
usam escurecimento para sustentar títulos. Hover amplia discretamente a foto;
redução de movimento remove transições e rolagem suave.

## Shapes

Cartões com curvas moderadas; controles com curva menor. Avatares circulares,
filtros e atalhos em pílulas. Logo preserva a proporção e a transparência.

## Components

Cabeçalho, navegação, busca e rodapé compartilhados. NewsCard separa destaque
fotográfico e linha de notícia. Poll e Comments são demonstrações em memória;
Sidebar apresenta assuntos e informa integrações futuras. Dados do WordPress,
SEO, fotos e contexto editorial mantêm a integração local preexistente.
Botões principais têm altura mínima de 44px; foco azul em fundo claro e amarelo
em fundo escuro. Existe atalho para o conteúdo e rótulos para formulários.

## Do's and Don'ts

- Preservar logo oficial, paleta do protótipo e identificação de ambiente local.
- Distinguir exemplos de relatos reais e funções locais de publicação real.
- Usar conteúdo e imagens da API local, preservando datas e fontes.
- Não inventar métricas, login autenticado ou confirmação de envio externo.
- Não publicar nem alterar sistemas de produção nesta etapa.

Verificação visual no Chrome e revisão independente de código/capturas inline.
Motor Impeccable indisponível; sem detector automático nem auditoria axe.

Atualização local de 02/12/2026: no modo normal, Poll usa a enquete selecionada
no WordPress e LiveComments substitui a demonstração. Campos de nome/e-mail,
envio para aprovação, like/deslike e respostas mantêm os tokens existentes.
Voz da Estrada cita o comentário aprovado escolhido no painel. Estados vazios
substituem os exemplos no modo normal. Demo continua isolada. Home, formulário
e conversa foram conferidos no desktop e em 390px, com dados de teste identificados.

Extensão de 03/12/2026: categorias reutilizam NewsCard da home e o componente
FeaturedComment. O cabeçalho de categoria tem título, total e linha amarela;
links de editorias usam pílulas com indicação da página atual. Sidebar de uma
coluna, na ordem Voz da Estrada/enquete, Escolha da redação e Em pauta na estrada.
Feed/coluna direita usa a divisão 2/1 existente; abaixo de 900px, sidebar após a
lista. Sem novos tokens globais. Conferência em 320/768/1024/1440px.

Extensão de 03/12/2026 — Guia de rodovias: corpo baseado no HTML fornecido, em
coluna de 1120px. Hero branco com título de 30px, seletor e barra horizontal de
27 UFs; faixa de cinco contatos; busca e filtros; três abas com borda amarela;
cartões em duas colunas, detalhes nativos e ações alinhadas ao rodapé do cartão.
Relatos em área azul suave e rodapé regional escuro com todas as UFs. O corpo
usa classes `guide-*` e CSS separado para preservar home/categorias/matérias.
Na faixa de emergência, vermelho escuro (#b91c1c) é token local do guia; DER usa
azul. No celular: hero/seletor, cartões e relatos empilhados, contatos em duas
colunas e DER em largura total. Scroll horizontal restrito à barra de estados e
às abas, com setas visíveis nos estados. Logo, cabeçalho e rodapé compartilhados.

Extensão de 03/12/2026 — Colaboradores: corpo em 1120px, baseado no HTML fornecido,
com hero branco, CTA amarelo, filtros em pílulas e grade de três colunas, duas até
960px e uma até 640px. Fotos originais dos profissionais substituem as iniciais
em círculos de 60px nos cartões, 80px nos perfis e 36px nas respostas. O usuário
forneceu a referência dos seis retratos; arquivos locais sem edição, recortados
somente na apresentação por object-fit. CSS `collab-*` separado, tipografia do
corpo system-ui conforme o anexo. Cabeçalho e rodapé compartilhados intactos.
Diálogos nativos, campos rotulados, foco visível e ciclo Tab/Shift+Tab. A extensão
preserva tokens globais; verde suave só sinaliza respostas do protótipo.
Extensão de 03/12/2026 — Pedágios: corpo de 1080px com classes `toll-*`, hero
azul e estrada vetorial decorativa do anexo, CTA amarelo e indicadores brancos.
Entregáveis em quatro colunas; tabela com cabeçalho verde e rolagem interna.
Grades passam por duas e uma coluna; hero e contato empilham até 960px.
FAQ usa details/summary e alerta usa dialog nativo, com foco visível e teclado.
CSS isolado em tolls.css; menu e rodapé apontam à nova rota compartilhada.


Extensão de 03/12/2026 — Perfis: corpo de 1120px incluindo gutters, hero branco
com retrato circular real, biografia e ações; trajetória/livros em duas colunas;
destaque dividido e artigos em três colunas, duas até 960px e uma até 600px.
Fotos substituem placeholders no hero e nos cinco perfis sugeridos. Estilos do
anexo isolados sob `.profile-page`, com correções de foco, controles de 44px,
estados vazios e diálogos nativos. Cabeçalho e rodapé compartilhados preservados.

Atualização de 15/12/2026 — Refinamento tipográfico e visual (UI/UX Pro Max):
preservando integralmente a paleta azul/amarelo e o CSS isolado das páginas
especiais, o portal passou a usar `@fontsource/plus-jakarta-sans` (títulos/UI) e
`@fontsource/ibm-plex-sans` (corpo/números tabulares) 100% locais. Aplicados
ajustes de escala legível (subindo metadados/resumos de 10–12px para 12–14px),
profundidade sutil no cabeçalho/mosaico, micro-interações padronizadas (180ms com
`prefers-reduced-motion`), hover discreto nos cartões do feed, filetes editoriais
em citações/Voz da Estrada/Informações da matéria e ocultação da barra de rolagem
nativa na faixa "Na sua rota" no celular. Na sequência, todas as 11 folhas de
estilo isoladas (`about`, `ask-expert`, `campaign-detail`, `campaigns`,
`collaborator-profile`, `collaborators`, `contact`, `highway-guide`, `studies`,
`tolls` e `victims-day`) foram alinhadas ao mesmo padrão, removendo sobrescritas
de `system-ui`.

## Padrão obrigatório para novas páginas

Toda nova página criada em `estradas-astro/src/pages/` **deve** nascer seguindo
este contrato (sem precisar retrabalho depois):

1. **Layout compartilhado:** envolver a página em `PortalLayout.astro` (que já
   carrega `portal.css` e as fontes locais `@fontsource/plus-jakarta-sans` e
   `@fontsource/ibm-plex-sans`).
2. **CSS isolado herdando os tokens globais:** criar um arquivo dedicado em
   `src/styles/<nome>.css` com prefixo único nas classes, **sem** sobrescrever
   `font-family` com `system-ui`, `Inter` ou `Arial`:
   - Corpo e textos corridos herdam `var(--font-body)` automaticamente.
   - Títulos (`h1`, `h2`, `h3`) herdam `var(--font-heading)` e `text-wrap: balance`.
   - Botões, abas, filtros, kickers, selos/badges e cabeçalhos de tabela devem
     declarar `font-family: var(--font-heading)`.
   - KPIs, tabelas, contadores, datas, valores de pedágio e telefones devem usar
     `font-variant-numeric: tabular-nums`.
   - Evitar textos importantes abaixo de `0.75rem` (12px).
3. **Micro-interações e superfícies:**
   - Escala de 3 tempos de `portal.css` (sem usar um único tempo para tudo):
     - `var(--dur-fast)` (`150ms`) para clique (`:active:not(:disabled) { transform: scale(.985) }`).
     - `var(--dur)` (`240ms` + `var(--ease)`) para transições suaves de cor, fundo, borda e sombra em botões, links, pílulas, abas e `<summary>` (já herdado globalmente via `:where(a, button, summary)`).
     - `var(--dur-media)` (`550ms` + `var(--ease-media)`) para zoom suave (`scale(1.04)`) em imagens de capa/cards no hover (animando apenas `transform` na GPU).
   - Cards interativos usam no hover `border-color: #b8c9e8; box-shadow: var(--shadow-card-hover); transform: translateY(-2px);`.
   - Sob `@media (prefers-reduced-motion: reduce)`, zerar movimentos espaciais e zoom (`transform: none`), preservando as transições suaves de cor/fundo/borda.
   - Filetes superiores em containers arredondados usam
     `box-shadow: inset 0 4px 0 0 var(--blue)` + `overflow: hidden` (evita ganchos
     nos cantos arredondados).
   - Banners azuis de destaque usam
     `background: linear-gradient(135deg, var(--blue) 0%, var(--blue-dark) 100%)`.
4. **Acessibilidade e escopo:** manter `noindex, nofollow`, alvos clicáveis de
   no mínimo `44×44px`, foco visível (`:focus-visible`), `textContent` para dados
   de usuário e verificação sem overflow horizontal em `320 / 768 / 1024 / 1440 px`.

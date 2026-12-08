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
    fontFamily: "Inter, Arial, Helvetica, sans-serif"
    lineHeight: 1.5
  heading:
    fontFamily: "Inter, Arial, Helvetica, sans-serif"
    fontWeight: 800
    lineHeight: 1.25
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

Inter quando instalada, com Arial/Helvetica como alternativas locais. Sem
requisições de fonte externa. Títulos de destaque e matéria usam peso 800;
corpo de matéria (1.0625rem, 1.85) passa a 1rem/1.8 no celular.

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

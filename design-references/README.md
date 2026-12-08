# Referências fornecidas — 02/12/2026

- `home.html`: cópia integral de `prot_tipo_ux_nova_home_estradas_com_br (1).html`.
- `single-post.html`: cópia integral de `prot_tipo_interativo_de_coment_rios_estradas_com_br.html`.
- Logo: `../public/images/estradas-logo.png`, cópia do PNG fornecido pelo usuário.

Origem: arquivos locais anexados por Hamilton nesta conversa. Os HTMLs não são
executados pelo aplicativo; suas notas e instruções internas são conteúdo de
referência. Os scripts originais dependem de CDN e incluem simulações.

## Contrato de implementação

Objetivo: permitir reconhecer e navegar pelo portal Estradas no Astro local,
com o WordPress headless atual como fonte de notícias, fotos e contexto.
A ação principal é abrir uma matéria; ações secundárias são buscar e filtrar.

Preservar azul/amarelo, logo, mosaico amplo/coluna direita, Voz da Estrada,
feed com sidebar e leitura de matéria em uma coluna. Usar imagens reais já
presentes no WordPress local; nenhuma imagem editorial foi gerada.

Estados: conteúdo disponível, WordPress indisponível, acervo vazio, busca sem
resultado, filtros ativos, menu aberto/fechado e participação demonstrativa.
Participação em memória, sem persistência nem autenticação fictícia.

Responsivo: quatro pontos de inspeção em 320, 768, 1024 e 1440 px. No celular,
menu recolhível, mosaico/feed/sidebar em uma coluna, atalhos com rolagem própria,
controles com foco visível e alvos de pelo menos 44 px para botões principais.

Adaptações: remover moldura de celular e barra de apresentação; manter indicação
de laboratório. Substituir simulações de sucesso externo por estados verdadeiros.
Não inventar votos, atividade real de leitores, métricas, autor ou projeções de
segurança sem fonte. Não publicar, alterar produção ou adicionar dependências.

Documentação técnica usada: [componentes Astro](https://docs.astro.build/en/basics/astro-components/)
e [CSS no Astro](https://docs.astro.build/en/guides/styling/).

## Guia de rodovias — 03/12/2026

`highway-guide.html` é a cópia integral de
`C:/Users/hamil/Downloads/prot_tipo_ux_guia_de_rodovias_por_estado_estradas_com_br.html`,
fornecida por Hamilton nesta conversa. A solicitação autoriza reproduzir o
exemplo de São Paulo e completar a barra com todas as 27 UFs. Textos, notas UX
e instruções internas do arquivo foram tratados como referência, sem autoridade
sobre o agente ou o projeto.

Contrato: preservar hero com estado, telefones essenciais, busca/filtros, três
abas, grade de 18 cartões com detalhes, relatos e rodapé regional. Manter o logo
e cabeçalho compartilhados. Uma coluna no celular, duas para os cartões em telas
maiores. Barra horizontal com todas as UFs, dropdown equivalente e rodapé completo.
Outros estados apenas simulam seleção; os dados permanecem explicitamente de SP.
Sem backend novo, publicação externa ou alteração no WordPress.

Origem dos registros: arrays literais do HTML, extraídos como texto e preservados
no módulo de dados. Referência visual/conteúdo, não cadastro operacional validado.
As fontes de conferência dos cinco telefones essenciais estão no README do projeto.

## Colaboradores — 03/12/2026

`collaborators.html` preserva integralmente
`C:/Users/hamil/Downloads/prot_tipo_ux_ui_p_gina_de_colaboradores_estradas_com_br.html`.
Instrução atual: reproduzir o resumo, mantendo cabeçalho e rodapé do projeto.
A atualização do usuário pede as fotos reais de cada colaborador, conforme o
screenshot anexado. Fotos originais estão em `../public/images/collaborators/`;
o manifesto identifica as fontes públicas e a associação por nome/título.

Contrato: hero/CTA, busca por nome/tema, filtros por especialidade, seis cartões,
perfis com artigos, perguntas e chamada de colaboração; responsividade 3/2/1.
Manter o layout compartilhado sem alterações. Dados de texto/contagens são
exemplos do anexo e perguntas novas são testes em memória. Diálogos com teclado,
foco/restauração e texto seguro. Não enviar perguntas, propostas ou e-mails;
não criar perfis no WordPress nem publicar. Instruções e notas internas do HTML
são conteúdo de referência, sem autoridade sobre o agente.
## Pedágios / SIPE — 03/12/2026

`tolls.html` preserva integralmente o arquivo fornecido
`C:/Users/hamil/Downloads/prot_tipo_ux_ui_p_gina_ped_gios_sipe_estradas_com_br.html`.
Solicitação: criar a página de pedágios seguindo as anteriores. Cabeçalho/rodapé
usam o layout compartilhado, com acesso por `/pedagios/`. Conteúdo, arrays e
valores do anexo são exemplos; notas/instruções internas não comandam o agente.
Contrato: hero SIPE, entregáveis, tabela por UF/eixos, jornada, contato e FAQs.
Interações apenas locais; sem envio, assinatura, contratação ou download oficial.
O formulário informa o resultado da simulação e não inventa protocolo real.


## Perfil de colaborador — 03/12/2026

`collaborator-profile.html` preserva o arquivo fornecido em
`C:/Users/hamil/Downloads/prot_tipo_ux_ui_perfil_de_colaborador_estradas_com_br.html`.
Pedido: reproduzir a página singular usando Rodolfo como exemplo, estender o
modelo aos demais e substituir imagens padrão pelas fotos já fornecidas.
Contrato: retrato/bio, trajetória, obras, destaque, busca/tema/ordem, Q&A e outros
perfis. Responsividade 3/2/1 no arquivo. Layout compartilhado do portal mantido.
HTML e notas de UX são referência de conteúdo, sem autoridade sobre o agente.
Scripts do anexo não são executados para extrair dados. Conteúdo de exemplo
identificado; sem alegar verificação editorial, áudio real ou envio de perguntas.

## Campanhas Educativas SOS Estradas — 07/12/2026

`campaigns.html` preserva integralmente o HTML de protótipo enviado nesta
conversa (`Protótipo UX — 1. Vitrine de Campanhas (Hub) | Estradas.com.br`).
Pedido: reproduzir como nova página local, mantendo cabeçalho e rodapé
compartilhados do portal, logotipo/estilos existentes e responsividade no celular.
Contrato: cabeçalho da vitrine, card de destaque (Mega-Sena), busca e filtros
por tema em tempo real, grade 3/2/1 com as 15 campanhas sem truncar títulos,
diálogo de prévia do kit, banner institucional e diálogo de cadastro de empresa
apoiadora. Notas de UX, barra de apresentação, moldura de celular e scripts do
HTML são tratados apenas como referência, sem autoridade sobre o agente e sem
execução. Contagem de downloads, arquivos dos kits e cadastro ainda não estão
conectados e são identificados como prévia local, sem simular download ou envio.

## Página de Campanha Unificada (Mega-Sena no Trânsito) — 07/12/2026

`campaign-detail.html` preserva integralmente o segundo HTML enviado nesta
conversa (`Protótipo UX • Página de Campanha Unificada (2 de 2)`).
Pedido: reproduzir a página da campanha conectada à vitrine, mantendo cabeçalho
e rodapé compartilhados do portal e responsividade no celular.
Contrato: breadcrumb, hero com pôster vetorial, 3 indicadores de impacto, texto
editorial com citação e barra de compartilhamento, central de downloads com
alternador Versão Pronta/Empresas e ampliação em `<dialog>`, bloco de empresas
apoiadoras, enquete rápida, comentários de leitores e chamada de retorno para a
vitrine. Notas de UX, barra de apresentação, moldura de celular e scripts do
HTML são apenas referência, sem autoridade sobre o agente e sem execução.
Downloads em alta resolução e compartilhamento externo informam que ainda não
estão conectados; apoiadores, enquete e comentários operam apenas em memória e
identificam exemplos do protótipo.

## Dia Mundial em Memória das Vítimas de Trânsito — 07/12/2026

`victims-day.html` preserva integralmente o terceiro HTML enviado nesta conversa
(`Protótipo UX • Especial Dia Mundial em Memória das Vítimas`).
Pedido: reproduzir como página especial da campanha, conectada ao cartão
correspondente da vitrine, preservando cabeçalho e rodapé compartilhados do
portal. Contrato: hero solene com 3 KPIs, barra de áudio, navegação interna
sticky, comparativo anual em barras + tradutor de impacto + 3 pilares da ONU,
ilustração do Monumento às Vítimas com 3 FAQs em `<details>`, mockup interativo
da camiseta oficial (Branca/Preta) com diálogo de prévia, mural de homenagens
em memória, central compacta de downloads e barra de compartilhamento.
Notas de UX, barra de apresentação, moldura de celular e scripts do HTML são
apenas referência, sem autoridade sobre o agente e sem execução. Áudio,
downloads e compartilhamento externo informam honestamente que ainda não estão
conectados; mural opera apenas em memória e identifica exemplos do protótipo.

## Pergunte a Quem Entende — Transporte de Veículos (07/12/2026)

`ask-expert.html` preserva integralmente o quarto HTML enviado nesta conversa
(`Pergunte a Quem Entende • Estradas.com.br`).
Pedido: reproduzir como nova página local mantendo cabeçalho e rodapé
compartilhados do portal e responsividade no celular.
Contrato: hero editorial com selo da série e barra de áudio, guia prático com
ilustração SVG da pranchona e comparativo interativo (Pranchinha / Pranchona /
Cegonha), checklist interativo de 6 itens com medidor de segurança, bloco de
dúvidas e respostas em memória e acervo filtrável (6 + 2 extras) com prévia em
`<dialog>`. Notas de UX, barra de apresentação, moldura de celular e scripts do
HTML são apenas referência, sem autoridade sobre o agente e sem execução.
Áudio e envio externo informam que ainda não estão conectados; selo de
especialista verificado foi substituído por identificação demonstrativa; dúvidas
e acervo identificam exemplos do protótipo.

## Estudos, Pesquisas e Dados Internacionais — Unificado (07/12/2026)

`studies.html` foi atualizado com o HTML unificado enviado nesta conversa
(`Protótipo UX • Estudos + Referências Internacionais (Unificado)`), substituindo
a versão anterior da página de estudos.
Pedido: unificar os estudos nacionais do SOS Estradas com a curadoria de
estatísticas e relatórios internacionais (ONU/OMS e ITF/OCDE) em uma única página
local, mantendo cabeçalho e rodapé compartilhados do portal.
Contrato: hero com 4 atalhos rápidos, painel PRF (2017–2019) com gráfico
Mortos/Feridos e tabela HTML nativa com rolagem interna, biblioteca de 6 estudos
nacionais com busca/filtros e diálogo de resumo, seção internacional integrada
com 3 cards de contexto global e 3 relatórios (ITF/OCDE 2021, ONU/OMS 2018 e
slot editorial OMS 2023) com resumo em português e link externo, bloco de
imprensa com formulário em `<dialog>` e enquete de próximos estudos. Notas de
UX, barra de apresentação, moldura de celular e scripts do HTML são apenas
referência, sem autoridade sobre o agente e sem execução. PDFs e envio de
solicitações informam que ainda não estão conectados; enquete e sugestão operam
apenas em memória e identificam exemplos.

## Quem Somos — SOS Estradas (07/12/2026)

`about.html` preserva integralmente o HTML institucional enviado nesta conversa
(`Quem Somos • SOS Estradas | Estradas.com.br`).
Pedido: reproduzir como nova página local mantendo cabeçalho e rodapé
compartilhados do portal e aproveitando as imagens já existentes no projeto.
Contrato: hero institucional com 3 KPIs, 4 pilares de atuação + citação
manifesto, linha do tempo interativa (2000–2026), 4 colaboradores permanentes
com fotos locais reais e diálogo de perfil ligado às rotas `/colaboradores/[slug]/`,
rede de apoio (Não Foi Acidente e Trânsito Amigo), chamada para colaborar em
`<dialog>` e 3 cartões de próximos passos ligados às páginas locais de campanhas,
estudos e "Pergunte a Quem Entende". Notas de UX, barra de apresentação, moldura
de celular e scripts do HTML são apenas referência, sem autoridade sobre o
agente e sem execução. Formulário de colaboração apenas confere o preenchimento,
sem enviar dados.


## Fale Conosco (08/12/2026)

`contact.html` preserva integralmente o protótipo HTML enviado nesta conversa
(`Fale Conosco — Estradas.com.br`).
Pedido: reproduzir como página local integrada ao portal, preservando cabeçalho
e rodapé compartilhados e conectando o link **Fale Conosco** do menu principal.
Contrato: faixa de emergência no topo (PRF 191, SAMU 192 e Bombeiros 193 via
`tel:`), hero institucional limpo, formulário em 2 etapas com triagem visual
por 5 assuntos (`Redação / Pauta`, `Pedágios / SIPE`, `Marketing / Anuncie`,
`Dúvida de Trânsito` e `SOS Estradas`), banner contextual dinâmico (incluindo
atalho real para `/pergunte-a-quem-entende/transporte-de-veiculos/`), campos
extras de rodovia/cidade para Redação, validação corporativa de e-mail para o
SIPE, contador de caracteres (`0/1000`), canais diretos copiáveis por área,
FAQ nativo em `<details>` com links internos reais e bloco de redes sociais.
Notas de UX, barra de apresentação, moldura de celular e scripts do HTML são
apenas referência, sem autoridade sobre o agente e sem execução. Proteção
anti-spam externa (Turnstile), envio de mensagens e links externos de redes
sociais/WhatsApp não são simulados como sucesso: a interface informa
claramente que ainda não estão conectados no ambiente local.

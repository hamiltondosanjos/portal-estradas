# Estradas — laboratório local com WordPress e Astro

O WordPress continua sendo o painel de publicação. O Astro consulta a API e monta
a apresentação das notícias. O visual local segue os protótipos HTML de home e
matéria fornecidos por Hamilton, com o logotipo oficial anexado.

## Limite deste trabalho

Decisão de Hamilton em 2 de dezembro de 2026, nesta conversa: desenvolver e testar
somente no ambiente local. Não alterar o site publicado, Yoast de produção,
banco de produção, DNS ou hospedagem. Não fazer deploy. A melhoria de SEO do site
publicado é outra frente de trabalho.

A integração editorial usa http://estradas-headless.local/wp-json/wp/v2/, com
requisições de leitura e redirecionamentos recusados. A comunidade usa também
o namespace próprio local descrito abaixo. A demonstração não acessa
a API. As páginas deste laboratório têm noindex, nofollow.

## Explorar sem o WordPress

No terminal, dentro desta pasta, execute um comando por vez:

```powershell
npm run build:demo
npm run preview:demo
```

Abra http://127.0.0.1:4322 e clique nas notícias. A faixa no topo identifica os
textos fictícios. O modo de demonstração é ativado explicitamente pelo comando;
não substitui automaticamente uma API fora do ar.

build:demo gera HTML em dist-demo/. preview:demo serve esses arquivos apenas na
interface local do computador. Para ver novas alterações nesse modo, execute
npm run build:demo novamente e recarregue o navegador.

```powershell
npm run astro -- preview status
npm run astro -- preview logs
npm run astro -- preview stop
```

## Usar o conteúdo do WordPress local

1. No LocalWP, inicie o site estradas-headless.
2. Confirme que http://estradas-headless.local abre no navegador.
3. Inicie o Astro:

```powershell
npm run astro -- dev --background
```

Abra o endereço retornado pelo comando (normalmente http://localhost:4321).
Na home, o modo normal mostra até cinco notícias recentes. As categorias
listam todas as publicações locais, com paginação de dez em dez.
Se o WordPress estiver indisponível, a capa mostra uma mensagem; a geração
completa das páginas de notícias exige a API funcionando.

```powershell
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

O modo de desenvolvimento atualiza o frontend conforme os arquivos mudam.
Já npm run build gera HTML estático em dist/: os dados refletem o momento daquela
geração. Uma notícia alterada no WordPress precisa de nova geração para aparecer
na versão estática. Publicação e atualização automática ficam para outra etapa.

## Mapa para aprender

| Arquivo | Responsabilidade |
| --- | --- |
| src/layouts/PortalLayout.astro | Molde compartilhado: documento HTML, cabeçalho, navegação e rodapé. O slot recebe o conteúdo de cada página. |
| src/pages/index.astro | Capa: consulta as notícias e apresenta o destaque e a lista. |
| src/pages/noticias/[slug].astro | Modelo de notícia. Slug é a parte legível do endereço; getStaticPaths define quais páginas gerar. |
| src/styles/portal.css | Cores, tipografia, espaçamentos e adaptação para celular. |
| src/lib/wordpress.ts | Ponte de leitura com o WordPress local e seleção explícita do modo de demonstração. |
| src/lib/demo-posts.ts | Textos fictícios para testar sem WordPress. |

Dentro de um arquivo .astro, o trecho entre os delimitadores --- executa no
servidor ou durante a geração. Abaixo dele fica o modelo HTML. O conteúdo da
notícia chega como HTML do WordPress; títulos são exibidos como texto.

## Verificações

### Contexto editorial — plugin SEO Estradas 0.5.0

O modelo de notícia lê também os arrays opcionais de rodovias, locais/trechos e
fontes preenchidos no WordPress local, além da situação opcional do trânsito.
`getPostContext` em `src/lib/wordpress.ts` consulta somente a origem local.
O quadro **Informações da matéria** exibe apenas os dados preenchidos, após
o texto da notícia; referências HTTP(S) viram links. Os valores são escapados
pelo Astro. A situação exige ativação, status conhecido e confirmação válida;
a data é apresentada em horário de Brasília. A data de edição do WordPress não
substitui a confirmação manual. A demonstração retorna contexto vazio.

O teste visual usou uma notícia descartável local, retirada após a conferência.
Como as rotas de desenvolvimento usam `getStaticPaths`, uma nova notícia pode
exigir reiniciar o servidor para renovar as rotas; a geração estática exige
novo `npm run build` após alterações de conteúdo. Nenhuma mudança em produção.

```powershell
npm test
npm run build:demo
```

Os testes usam o runner do Node. Verificam que a demonstração não usa a rede e
que o modo normal mantém a origem local e recusa redirecionamentos. Isso não
substitui o teste real com o LocalWP ligado.

## Amostra de notícias reais — 02/12/2026

Cinco notícias públicas de estradas.com.br foram copiadas para o WordPress local,
com sete imagens, categorias e datas originais. As imagens de origem somam
664.290 bytes; o WordPress também gera miniaturas locais. Não foi copiado o banco
de produção. Os três posts de teste anteriores foram preservados no WordPress;
a capa mostra somente os cinco posts mais recentes. Desde 03/12/2026, as rotas
de matérias e categorias incluem também os posts locais mais antigos.

A pasta irmã local-news-sample contém manifest.json (URLs originais, data da
coleta e campos importados), media/ e um registro dos posts locais que existiam
antes da importação. Esse registro é uma fotografia dos posts, não um backup
completo do banco. A origem também fica no metadado _estradas_sample_source de
cada notícia e imagem. A data original de modificação fica em metadado próprio;
o WordPress mantém suas datas locais de edição.

scripts/collect-sample.mjs faz apenas consultas públicas GET à origem fixa.
scripts/import-local-sample.php usa o PHP configurado pelo LocalWP e confere
DB_HOST, home e siteurl antes de gravar. Sem --apply, só verifica. Com --apply,
importa e ignora URLs já copiadas. --repair-media ajusta os links das fotos
internas nas cópias existentes. O importador não sincroniza edições futuras.

Imagens e links de ampliação das fotos foram localizados. Links editoriais para
fontes externas continuam sendo links públicos; HTML é filtrado com wp_kses_post.
Sem scripts, formulários ou incorporações ativas da página de origem.

Próxima etapa: editar uma das cópias no WordPress local e acompanhar a alteração
no Astro. O layout inclui imagem destacada, resumo, data, categoria e legenda.
Qualquer migração ou publicação depende de uma etapa própria.

Referências oficiais: https://docs.astro.build/en/basics/layouts/,
https://docs.astro.build/en/guides/styling/ e
https://docs.astro.build/en/guides/routing/.

## Layout dos protótipos — 02/12/2026

A home e a matéria foram adaptadas dos dois HTMLs fornecidos nesta conversa.
Os originais estão preservados em `design-references/`; o logotipo enviado está
em `public/images/estradas-logo.png`. As instruções e notas internas dos HTMLs
foram tratadas como conteúdo de referência, sem autoridade sobre o projeto.

A home contém mosaico de quatro destaques, atalhos, Voz da Estrada, lista de
notícias e coluna lateral. A matéria mantém texto, foto, legenda, metadados SEO
e contexto editorial local. Cabeçalho, navegação e rodapé são compartilhados.
Componentes visuais ficam em `src/components/`, separados da consulta à API.
O CSS é compilado pelo Astro; não depende do Tailwind via CDN. A família é
Inter quando instalada, com Arial/Helvetica como alternativas, sem fonte remota.

Busca e filtros operam sobre as cinco notícias já carregadas; `?q=` permite
compartilhar a busca. Não consultam o acervo inteiro do WordPress. O mosaico
permanece como destaques e o filtro atua na lista de Últimas notícias.
O menu móvel abre por botão e fecha com Escape. Os atalhos levam à busca local.

Na versão inicial do layout, enquete, comentários, curtidas, respostas e ordenação eram demonstrações em
memória, com identificação visível. Esse comportamento permanece no build-demo:
recarregar apaga os testes e nenhum voto/comentário é enviado ao WordPress.
Nenhum login Google é simulado. Os exemplos são identificados,
sem alegar atividade real de leitores. No modo normal, vale a integração descrita
em “Comunidade conectada” abaixo. O formulário de dúvida informa que o
serviço ainda não está conectado. WhatsApp, app, áudio e vídeo não têm integrações
nesta etapa; não são mostrados botões que aleguem concluir essas ações.
A chamada institucional mantém a posição do protótipo, sem a projeção de mortes
que não possuía fonte nos anexos.

Validação: nove testes Node passaram, além de `build:demo` (quatro páginas) e
`build` com a API local (seis páginas). A resolução de `estradas-headless.local`
exigiu o build fora do isolamento do sandbox. No Chrome foram conferidos home e
matéria nas larguras 320/768/1024/1440, sem overflow horizontal ou imagens
quebradas carregadas. Busca com/sem resultados, categorias, menu/Escape,
enquete, comentário com marcação HTML exibida literalmente, curtida, resposta,
filtro editorial e limpeza ao recarregar foram verificados. Console sem erros ou
avisos. Não há lint/type-check/axe configurados; o build e a revisão semântica
não substituem uma auditoria completa WCAG nem teste com leitor de tela.
A revisão visual foi feita com capturas no navegador. O engine opcional do
Impeccable estava indisponível; nenhum detector desse engine foi executado.

A revisão final também corrigiu a preservação de rascunhos de resposta ao curtir
ou ordenar e bloqueou a submissão nativa do formulário quando JavaScript estiver
indisponível. Ambos os comportamentos foram conferidos após a correção; o HTML
gerado contém textarea e submit desabilitados, habilitados só após inicialização.

## Comunidade conectada — 02/12/2026

O plugin próprio **Comunidade Estradas 0.1.0**, instalado somente no WordPress
local, adiciona Enquetes e o submenu Destaques da home. Nele a redação escolhe
a enquete do dia e um comentário aprovado para a Escolha da redação.
No modo normal, home e matéria usam o cadastro real. Sem seleção, a home mostra
mensagem de espera; não inventa participação de leitores.

Votos, like/deslike, comentários e respostas persistem no WordPress local.
Envios de leitores exigem nome, e-mail privado e moderação. Votos/reação são
limitados por cookie assinado, com unicidade no banco; não garantem pessoa única.
A mesma enquete vale na home e nas matérias. Seleção e encerramento são manuais.
O modo build-demo continua isolado e demonstrativo.

No dev, /community-api é um proxy para a origem local, configurado no Vite.
O build estático não fornece esse proxy: uma futura publicação precisa configurá-lo
no servidor e rever HTTPS, origens e cache. Troca de destaques exige recarregar
o dev ou gerar novamente o HTML estático. Nenhum deploy foi feito.

Instruções, contrato, persistência, validação e limites:
`../wordpress-plugins/estradas-community/README.md`.

## Categorias — 03/12/2026

Modelo único em `src/pages/categoria/[slug]/[...page].astro`, reutilizando o
NewsCard da home. Listagem à esquerda; sidebar de uma coluna à direita na ordem
Voz da Estrada/enquete → Escolha da redação → Em pauta na estrada. Abaixo de
900px, a sidebar passa para depois da lista. A comunidade usa os mesmos dados e
componentes da home; nenhuma mudança em votos, comentários ou autenticação.

- Exemplo: http://localhost:4321/categoria/noticias/
- `/noticias/` também abre essa categoria, por redirecionamento.
- As outras categorias são geradas a partir do cadastro do WordPress local,
  inclusive categorias vazias. Links no menu, rodapé e etiquetas dos cards usam
  a categoria real quando há correspondência; os demais atalhos mantêm a busca.
- Categorias e posts são lidos em todas as páginas da API (`per_page=100` e
  `X-WP-TotalPages`). Cada arquivo exibe dez notícias por página, com anterior e
  próxima em `/categoria/slug/2/`, `/3/` etc. Não há corte nas cinco da home.
- Uma categoria mãe inclui notícias das filhas sem duplicação; notícias em mais
  de uma categoria aparecem em cada arquivo correspondente. Ordem mais recente
  primeiro. O total considera os posts efetivamente recebidos.
- Todas as matérias locais também têm rotas geradas, para que links de posts
  antigos nos arquivos possam abrir. A home continua limitada às cinco recentes.
- Novas categorias/posts exigem nova geração estática. No dev, pode ser preciso
  reiniciar o servidor para atualizar `getStaticPaths`. Nenhum conteúdo público
  foi importado ou alterado nesta etapa.

Referência de organização: https://estradas.com.br/noticias/, observada ao vivo
no navegador em 03/12/2026. A consulta textual da busca tinha uma cópia antiga;
a conferência visual usou a página atual. O layout local mantém a direção
visual já implementada e a ordem de sidebar solicitada na conversa.

Validação: 16 testes Node, build-demo (6 páginas), build normal (14 páginas).
Quatro categorias e oito matérias locais geradas. Conferidas as larguras
320/768/1024/1440 sem overflow horizontal e a sidebar na ordem acima; navegação
entre categorias, abertura de uma notícia antiga, volta, menu móvel/Escape e
redirecionamento `/noticias/`. Console sem erros/avisos durante a conferência.
Os testes cobrem 23 posts em três páginas, categoria vazia, subcategorias,
multicategoria, leitura de várias páginas da API, falha intermediária e demo
sem rede. A amostra real tem no máximo quatro posts por categoria, portanto
anterior/próxima foram verificados pela lógica de paginação, sem criar notícias
no banco para forçar uma segunda página. Sem auditoria axe/type-check adicional.

Documentação técnica: https://docs.astro.build/en/guides/routing/ e
https://developer.wordpress.org/rest-api/reference/categories/.

## Guia de rodovias por estado — São Paulo (03/12/2026)

Pedido de Hamilton: reproduzir o HTML de guia de rodovias e acrescentar todas as
UFs na barra para avaliar seu tamanho. A página está em
http://localhost:4321/informacoes-das-estradas/sao-paulo/ e o menu **Informações
das Estradas** abre esse exemplo. `/informacoes-das-estradas/` redireciona para SP.

O original foi preservado em `design-references/highway-guide.html`.
Os 10 registros de concessionárias, 4 de órgãos e 4 de polícia/câmeras foram
copiados dos arrays do anexo para `src/lib/highway-guide-data.ts`, sem executar
scripts do documento. Nomes, telefones, trechos e selos Free Flow desse cadastro
são conteúdo do protótipo; não representam um cadastro operacional atualizado.
O layout identifica a origem dos dados. A página não busca nem grava no banco.

A barra, o seletor e o rodapé incluem os 26 estados e o Distrito Federal. SP fica
no início da barra; os outros vêm em ordem alfabética. O rodapé agrupa Sudeste,
Sul, Centro-Oeste, Nordeste e Norte com 4/3/4/9/7 UFs. A barra tem rolagem própria,
setas e foco por teclado; a página inteira não ganha overflow horizontal.
Selecionar outra UF altera título, breadcrumb e `?uf=`, mantendo um aviso explícito
que contatos e relatos abaixo continuam sendo de SP. Reload preserva a simulação
selecionada. Voltar a SP remove o aviso. Nenhum cadastro de outro estado foi
inventado ou importado.

Busca aceita nome, código com/sem hífen e palavras sem acento; pode ser combinada
com região ou Free Flow. Abas têm roles/associações, foco móvel e teclas
Esquerda/Direita/Home/End. Filtros de região só se aplicam a concessionárias.
Detalhes são elementos HTML nativos e não perdem sua abertura ao filtrar.
Sem JavaScript, os 18 cartões ficam disponíveis e os controles não conectados
ficam desabilitados.

Adaptações ao anexo: cabeçalho/rodapé e logo reais do projeto, sem barra de
apresentação/moldura de celular; CSS próprio sem CDN/fonte remota; labels para
formulários; relatos identificados como exemplos; botões não alegam abrir serviços
inexistentes. Na faixa essencial, links `tel:` realmente encaminham ao discador,
e botões separados copiam. Nos cartões do cadastro, o telefone é copiado com
feedback de sucesso/falha; WhatsApp/Site e Pedágios informam que a integração
não está conectada. Nenhuma chamada telefônica foi feita durante os testes.

Telefones essenciais 190/191/192/193 conferidos em fonte oficial em 03/12/2026:
https://www.gov.br/mcom/pt-br/noticias/2026/setembro/emergencia-voce-sabe-para-quem-ligar-quando-precisa-de-ajuda/.
DER-SP 0800 055 5510 conferido na página oficial:
https://www.der.sp.gov.br/WebSite/Contatos/AtendimentoUsuario.aspx.
Essa conferência não valida os demais contatos/concessões do protótipo.

O formulário de relatos é independente dos comentários WordPress. Funciona em
memória, com campos limitados/validados e DOM via textContent; recarregar apaga
o teste. Sem persistência nem envio externo. O HTML deixa campos e submit
desabilitados até instalar o handler, evitando submissão nativa sem JavaScript.

Validação: 20 testes Node passaram; build-demo com 8 páginas e normal com 16.
No navegador, conferidos 320/768/1024/1440 px sem overflow horizontal, busca
SP348/Litoral/Free Flow com BR116, vazio/reset, abas por teclado, detalhes,
simulação RR/TO e volta a SP, reload, cópia, aviso de serviço não conectado,
relato com HTML exibido como texto e limpeza ao recarregar. Todas as 27 UFs
estão presentes nos três seletores. Menu Home → Informações abre SP. Console
sem erros/avisos. Sem auditoria axe ou testes com leitor de tela nesta etapa.

## Colaboradores com fotos — 03/12/2026

Pedido de Hamilton: implementar o resumo dos colaboradores a partir do HTML
anexado, preservando cabeçalho e rodapé atuais. Durante o trabalho, acrescentou
que cada profissional deve aparecer com sua foto em vez das iniciais.
Página: http://localhost:4321/colaboradores/.

O corpo segue `design-references/collaborators.html`: apresentação com CTA,
busca/filtros, grade de seis perfis, perguntas respondidas e chamada para novas
colaborações. A grade é 3/2/1 conforme a largura. `PortalLayout.astro` não foi
alterado nesta tarefa; cabeçalho e rodapé são os existentes. O CSS usa classes
`collab-*`/`collaborators-page`, com regras de diálogo isoladas.

As seis fotos foram obtidas da página pública
https://estradas.com.br/colaboradores-sos-estradas/ e copiadas sem edição para
`public/images/collaborators/`. A associação usa o título/nome do HTML da página,
correspondendo à referência visual enviada, sem inferir identidade por aparência.
São fotos de Fernando Diniz, Fernando Pedrosa, Francisco Garonce, Jack Szymanski,
Rodolfo Alberto Rizzotto e Rodrigo Kleinübing. Arquivos de 324×235, cerca de 80 KiB
no total, servidos localmente em cartões, perfis e respostas. O manifesto registra
URLs, nomes, bytes e data. Recorte de apresentação é feito apenas com CSS.

Perfis, credenciais, textos de artigos, contagens e perguntas/respostas vieram do
protótipo, não do banco WordPress. A tela os identifica como exemplos, sem
confirmar credenciais ou alegar artigos publicados/revisados nesta implementação.
Títulos de artigos abrem o perfil com a lista de exemplo, sem URLs fictícias.
As respostas reproduzidas não receberam revisão técnica ou jurídica nesta etapa.

A busca combina especialidade e palavras, ignora acentos/caixa e cobre também
bio completa, credenciais e títulos recentes. Isso permite encontrar `frete`,
que o placeholder do original sugeria mas o filtro original não localizava.
Os perfis e perguntas usam `<dialog>` nativo com fechamento/Escape, restauração
de foco, foco inicial no topo e ciclo explícito Tab/Shift+Tab nos extremos.
Ao passar do perfil para perguntar, o profissional já vem selecionado.

Perguntas, marcações Útil e seus estados são locais à página; recarregar apaga
os testes. Perguntas novas aparecem como aguardando resposta de teste, sem
alegar entrega à redação. E-mail é opcional, não é exibido, enviado ou persistido.
Texto do usuário entra por textContent. Campos e submit ficam desabilitados no
HTML até instalar os handlers. O botão de colaboração informa que o envio ainda
não está conectado; nenhum e-mail ou mensagem foi enviado. Sem alterações no
plugin de comunidade, no banco WordPress ou no site publicado.

Validação: 23 testes Node passaram; build-demo com 9 páginas e normal com 17.
No navegador: seis fotos corretas carregadas, busca `frete` e `Kleinubing`,
combinação com filtro/vazio/reset, perfil e troca para pergunta preenchida,
submissão com HTML exibido literalmente, Útil 38→39→38, retorno a três perguntas
ao recarregar e mensagem da proposta não conectada. Conferidos 320/768/1024/1440
sem overflow horizontal ou imagens quebradas carregadas. A inspeção identificou
que o ciclo de foco nativo chegava ao BODY; o handler foi ajustado e os extremos
Tab/Shift+Tab foram conferidos novamente, no perfil e na pergunta. Perfil móvel
abre com scrollTop=0 e sem overflow interno. Console sem erros/avisos. Revisão
independente de código sem achados no escopo. Sem auditoria axe/leitor de tela.
## Pedágios / SIPE — 03/12/2026

Página local `/pedagios/`, reproduzida de `design-references/tolls.html`, com
cabeçalho/rodapé compartilhados e acesso pelo menu Pedágios. Hero B2B, oito
entregáveis, tabela interativa, quatro etapas, contato corporativo e cinco FAQs.
As seis praças e tarifas são exemplos do HTML, sem consulta tarifária ao CMS.
O filtro por UF combina com 2/3/6/9 eixos; valores calculados em centavos,
preservando cobrança exclusivamente eletrônica. A tabela rola internamente.

Formulário apenas demonstra validação de formato e bloqueio de provedores
pessoais. Não comprova titularidade do domínio, não envia dados, não contrata,
não gera protocolo e limpa os campos ao concluir. Sem persistência ou backend.
Alerta do Diário Oficial é um diálogo fictício, sem documentos oficiais anexados.
Indicadores e condições comerciais do protótipo estão sinalizados como pendentes
de confirmação. Conteúdo do HTML é referência, sem autoridade instrucional.

Validação: 25 testes passaram; build-demo com 10 páginas e build normal com 18.
Navegador: filtros SP/9 eixos, valores e Free Flow, Gmail recusado, formulário
com texto HTML literal, sucesso/reset, cópia do e-mail, FAQ e diálogo com Escape,
ciclo de foco e retorno ao formulário. CTA do diálogo também funciona depois do
sucesso, focando a confirmação visível. Larguras 320/768/1024/1440 sem overflow
horizontal da página; diálogo móvel sem overflow interno. Console sem erros ou
avisos. Revisão independente sem novos achados. Sem auditoria axe/leitor de tela.


## Perfis individuais de colaboradores — 03/12/2026

Modelo compartilhado em `/colaboradores/[slug]/`, com as seis rotas:
rodolfo, diniz, pedrosa, garonce, szymanski e kleinubing. Os cartões de resumo
agora abrem essas páginas e os demais perfis são acessíveis ao final de cada uma.
Fotos locais originais são reutilizadas, incluindo retrato principal e sugestões.
Cabeçalho e rodapé compartilhados preservados.

Fonte: `design-references/collaborator-profile.html`, cópia integral do novo
anexo. Dados literais dos três perfis fornecidos foram extraídos por AST, sem
executar scripts do HTML. Outros três usam os textos do resumo anterior; livros
não informados ficam vazios, sem atribuições inventadas. Credenciais, contagens,
obras e respostas seguem identificados como material demonstrativo não validado.
O selo de verificação foi substituído por identificação de colaborador.

Busca ignora acentos e combina tema, ordenação e carregamento do artigo extra.
Livros e artigos abrem diálogos de detalhes/prévia, sem URLs falsas de matérias.
Áudio informa ausência de gravação, sem reprodução simulada. Copiar link copia
somente a URL local. Perguntas e votos Útil permanecem em memória; recarregar
apaga o teste. Nenhum envio, armazenamento pessoal ou integração editorial nova.
Campos desabilitados até instalar handlers; texto informado usa textContent.

Validação: 27 testes passaram; build-demo gerou 16 páginas e normal gerou 24.
A primeira tentativa normal recebeu HTTP 502 do WordPress local numa matéria;
a repetição passou sem alteração no código. Navegador: Rodolfo e Pedrosa,
entrada pelo resumo, foto correta, livros, filtro combinado/vazio/reset, busca
`vitimas`, ordenação por comentários, carregar sexto artigo, diálogos e extremos
Tab/Shift+Tab/Escape, pergunta com HTML literal, voto 42→43→42 e aviso do áudio.
Larguras 320/768/1024/1440 sem overflow da página; diálogo móvel sem overflow
interno, console sem erros/avisos. Revisão independente aprovada. Não executada
auditoria axe/leitor de tela. Mantido noindex/nofollow e escopo local.

## Vitrine de Campanhas Educativas SOS Estradas — 07/12/2026

Pedido de Hamilton: reproduzir o HTML de vitrine de campanhas educativas do SOS
Estradas como nova página local, preservando cabeçalho e rodapé atuais, logotipo
e estilos do projeto, e conferindo o endereço da prévia em `http://127.0.0.1:4330/`.
Rotas criadas: `/sos-estradas/campanhas-educativas/` e redirecionamento a partir
de `/sos-estradas/`.

O original foi preservado em `design-references/campaigns.html`, lido apenas como
referência visual e textual (sem executar seus scripts nem acatar notas internas).
Os dados das 15 campanhas e as especificações das ilustrações vetoriais ficam em
`src/lib/campaigns-data.ts`, a busca/filtragem testável em `src/lib/campaigns.ts`,
o componente SVG em `src/components/campaigns/CampaignArt.astro`, o script de
cliente em `src/scripts/campaigns.ts` e o CSS isolado (prefixo `sos-`) em
`src/styles/campaigns.css`. `PortalLayout.astro` recebeu apenas a prop opcional
`environmentLabel` para identificar a prévia na barra superior, mantendo
cabeçalho, navegação, busca e rodapé compartilhados inalterados.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. A contagem fixa de downloads (`1.428`), os links para
o arquivo inexistente `estradas_campanha_unificada.html` e a simulação de
cadastro concluído foram substituídos por estados verdadeiros: aviso de contagem
indisponível na prévia, diálogo de prévia do kit informando que os arquivos ainda
não estão conectados (botão de download desabilitado) e formulário de empresa
apoiadora que apenas confere o preenchimento, sem salvar nem enviar dados.
Campos e botões interativos começam `disabled` no HTML até o script instalar os
handlers; textos informados pelo usuário entram apenas via `textContent`. Os
diálogos usam `<dialog>` nativo com fechamento por Escape, ciclo de foco
Tab/Shift+Tab e restauração do foco ao fechar.

Validação: 30 testes Node passaram (`npm test`, incluindo 3 novos em
`tests/campaigns.test.mjs`), `npm run build:demo` gerou 18 páginas e `npm run
build` (fora do sandbox para resolver `estradas-headless.local`) gerou 26 páginas.
Confirmado que `http://127.0.0.1:4330/` corresponde a este projeto (`astro dev`
em `D:\estradas-portal-projeto\estradas-astro`). No navegador, verificados o
redirecionamento `/sos-estradas/` → `/sos-estradas/campanhas-educativas/`,
cabeçalho/rodapé compartilhados, hero e 15 cards, larguras 320/768/1024/1440 px
sem overflow horizontal (3/3/2/1 colunas), filtro "Transporte Profissional" (4 de
15), busca sem acento (`tacografo`), estado vazio (`zzzzz`), limpeza de filtros,
diálogo de prévia com Escape e restauração de foco, e cadastro de apoiadora com
validação nativa e texto HTML literal (`<b>Teste</b>`) exibido sem injeção. A
primeira checagem identificou recorte vertical da arte Mega-Sena no diálogo de
prévia; após ajustar `preserveAspectRatio="xMidYMid meet"` e `height: auto` em
`.sos-dialog-art`, a revalidação confirmou a arte inteira visível em 1440 px e
320 px, sem overflow e sem erros de console ou rede. Não foram executados lint,
type-check nem auditoria axe/leitor de tela. Mantido `noindex, nofollow` e
escopo estritamente local.

## Página de Campanha Unificada — Mega-Sena no Trânsito (07/12/2026)

Pedido de Hamilton: implementar a página da campanha unificada a partir do
segundo HTML enviado, mantendo cabeçalho e rodapé compartilhados do portal e
integrando-a à vitrine de campanhas.
Rota criada: `/sos-estradas/campanhas-educativas/mega-sena-no-transito/`.
Na vitrine (`/sos-estradas/campanhas-educativas/`), o botão principal do hero,
o cartão da campanha em destaque e o botão do diálogo de prévia agora levam
diretamente para essa página; na página da campanha, o breadcrumb e a chamada
final retornam à vitrine.

O original foi preservado em `design-references/campaign-detail.html` (lido
apenas como referência visual e textual, sem executar seus scripts). Os arquivos
criados são `src/lib/campaign-detail-data.ts` (dados do protótipo),
`src/lib/campaign-detail.ts` (funções testáveis de nome de arquivo, cálculo de
enquete e validação de e-mail), `src/components/campaigns/MegaPosterArt.astro`
(pôster vetorial SVG nas proporções Feed, Stories, Cartaz A3 e Banner, nas
versões Pronta e Empresas), `src/scripts/campaign-detail.ts` (interações de
cliente sem `innerHTML`, com `<dialog>` nativo e `textContent`),
`src/styles/campaign-detail.css` (CSS isolado com prefixo `camp-`) e
`tests/campaign-detail.test.mjs`.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. O alternador "Versão Pronta" vs "Versão para Empresas"
atualiza ao vivo as 4 miniaturas SVG (exibindo `[ SUA LOGO AQUI ]`) e os nomes
de arquivo previstos, inclusive dentro do diálogo de ampliação. A contagem fixa
de downloads (`1.428`), a barra falsa de progresso `.zip` e os botões de redes
sociais foram substituídos por avisos verdadeiros de que downloads e
compartilhamento externo ainda não estão conectados nesta prévia local; apenas
"Copiar Link" copia a URL local atual. Os 3 apoiadores, 4 opções de enquete e
2 comentários iniciais são identificados como exemplos do protótipo, e novas
interações (registro de apoiador, voto, curtida e comentário) ficam apenas em
memória, sendo limpas ao recarregar. Campos e botões interativos começam
`disabled` no HTML até o script instalar os handlers.

Validação: 34 testes Node passaram (`npm test`, incluindo 4 novos em
`tests/campaign-detail.test.mjs`), `npm run build:demo` gerou 19 páginas e
`npm run build` (fora do sandbox para resolver `estradas-headless.local`) gerou
27 páginas. No navegador (`http://127.0.0.1:4330`), verificados o fluxo vitrine
→ campanha, cabeçalho/rodapé compartilhados, todas as seções, larguras
320/768/1024/1440 px sem overflow horizontal, alternador Pronta/Empresas,
diálogo de ampliação com Escape e restauração de foco, avisos honestos de
download e WhatsApp, cadastro de apoiador com HTML literal (`<b>Empresa Teste</b>`),
enquete (1.124 → 1.125), curtida (19 → 20 → 19) e comentário com HTML literal
(`<i>Autor</i>`, `<script>x</script>`) sem injeção. A primeira checagem apontou
overflow horizontal no diálogo em 320 px (nome de arquivo longo no aviso) e
recorte lateral de texto nos SVGs de Feed/Stories; após envolver o aviso em
`<span>` com `min-width: 0; overflow-wrap: anywhere` e escalar as fontes do SVG
proporcionalmente à largura, a revalidação confirmou 0 overflow em 320 px,
texto legível nos 4 formatos e 0 erros de console ou rede. Não foram executados
lint, type-check nem auditoria axe/leitor de tela. Mantido `noindex, nofollow`
e escopo local.

## Especial Dia Mundial em Memória das Vítimas de Trânsito — 07/12/2026

Pedido de Hamilton: reproduzir o HTML da campanha especial do Dia Mundial em
Memória das Vítimas de Trânsito, preservando cabeçalho e rodapé compartilhados
do portal e integrando-a à vitrine de campanhas.
Rota criada: `/sos-estradas/campanhas-educativas/dia-mundial-em-memoria-das-vitimas/`.
Na vitrine (`/sos-estradas/campanhas-educativas/`), o primeiro cartão (`c1`)
agora abre diretamente essa página, e o breadcrumb e o banner final dela levam
de volta à vitrine.

O original foi preservado em `design-references/victims-day.html` (lido apenas
como referência, sem executar seus scripts). Os arquivos criados são
`src/lib/victims-day-data.ts` (KPIs, barras, tradutor de impacto, pilares, FAQs
e 3 homenagens de exemplo), `src/lib/victims-day.ts` (funções puras testáveis),
`src/components/campaigns/OfficialShirtArt.astro` (mockup SVG da camiseta
Branca/Preta), `src/scripts/victims-day.ts` (interações de cliente sem
`innerHTML`, com `<dialog>` nativo e `textContent`), `src/styles/victims-day.css`
(CSS isolado com prefixo `mem-`) e `tests/victims-day.test.mjs`.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. O player de áudio não simula reprodução com timer:
exibe o estado de gravação indisponível e informa ao clique que o áudio ainda
não está conectado nesta prévia. A contagem fixa de downloads (`2.184`), os
botões de download e o compartilhamento em redes sociais informam honestamente
que ainda não estão conectados; "Copiar #DiaMundialVitimasDeTransito" e
"Copiar Link" copiam a hashtag e a URL local atual. O tradutor de impacto, o
seletor Branca/Preta da camiseta, o acordeão nativo `<details>` e o diálogo da
arte funcionam de forma real no cliente. O mural de velas (148 velas e 3
homenagens iniciais) identifica os exemplos do protótipo e mantém novas
homenagens e cliques de solidariedade apenas em memória.

Validação: 37 testes Node passaram (`npm test`, incluindo 3 novos em
`tests/victims-day.test.mjs`), `npm run build:demo` gerou 20 páginas e
`npm run build` (fora do sandbox para resolver `estradas-headless.local`) gerou
28 páginas. No navegador (`http://127.0.0.1:4330`), verificados o link do
cartão `c1` da vitrine para a nova página, cabeçalho/rodapé compartilhados,
todas as seções, larguras 320/768/1024/1440 px sem overflow horizontal, aviso
de áudio indisponível, tradutor de impacto (`Por Hora` / `Em 10 Anos`),
`<details>` do Monumento, troca para camiseta Preta, diálogo da camiseta com
`Escape`, restauração de foco e 0 overflow interno em 320 px, solidariedade
(24 → 25 → 24), nova homenagem com HTML literal (`<b>Ana Teste</b>`,
`<i>Lucas</i>`, `<script>x</script>`) sem injeção e contador 148 → 149, além
dos avisos de download e WhatsApp, com 0 erros de console ou rede. Não foram
executados lint, type-check nem auditoria axe/leitor de tela. Mantido
`noindex, nofollow` e escopo local.

## Pergunte a Quem Entende — Transporte de Veículos (07/12/2026)

Pedido de Hamilton: reproduzir o HTML da série "Pergunte a Quem Entende" sobre
transporte de veículos, mantendo cabeçalho e rodapé compartilhados do portal.
Rotas criadas: `/pergunte-a-quem-entende/transporte-de-veiculos/` e
redirecionamento a partir de `/pergunte-a-quem-entende/`.

O original foi preservado em `design-references/ask-expert.html` (lido apenas
como referência, sem executar seus scripts). Os arquivos criados são
`src/lib/ask-expert-data.ts` (comparativo dos 3 equipamentos, 6 itens do
checklist, 3 dúvidas de exemplo e 8 guias do acervo), `src/lib/ask-expert.ts`
(funções puras testáveis para comparativo, medidor de segurança e filtro do
acervo), `src/scripts/ask-expert.ts` (interações de cliente sem `innerHTML`,
com `<dialog>` nativo e `textContent`), `src/styles/ask-expert.css` (CSS
isolado com prefixo `ask-`) e `tests/ask-expert.test.mjs`.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. O selo "Especialista Verificado" foi substituído por
"Orientação técnica · Exemplo", sem alegar credenciais validadas. O player de
áudio informa honestamente que a gravação ainda não está conectada nesta prévia,
sem reprodução simulada. O comparativo (Pranchinha/Pranchona/Cegonha), o
checklist de 6 itens com medidor dinâmico e o acervo filtrável com carregamento
dos 2 itens extras funcionam de forma real no cliente. Os itens do acervo abrem
um `<dialog>` de prévia informando que a página completa ainda não está
publicada. As 3 dúvidas iniciais são identificadas como exemplos do protótipo,
e novas perguntas e votos "Útil" ficam apenas em memória (recarregar limpa o
teste). Campos e controles começam `disabled` no HTML até o script instalar os
handlers.

Validação: 41 testes Node passaram (`npm test`, incluindo 4 novos em
`tests/ask-expert.test.mjs`), `npm run build:demo` gerou 22 páginas e
`npm run build` (fora do sandbox para resolver `estradas-headless.local`) gerou
30 páginas. No navegador (`http://127.0.0.1:4330`), verificados o
redirecionamento `/pergunte-a-quem-entende/` → `/pergunte-a-quem-entende/transporte-de-veiculos/`,
cabeçalho/rodapé compartilhados, todas as seções, larguras 320/768/1024/1440 px
sem overflow horizontal (incluindo diálogo em 320 px), aviso de áudio, abas do
comparativo, checklist 0→3→6 itens, botão Útil (29→30→29), nova dúvida com HTML
literal (`<b>Marcelo Teste</b>`, `<script>x</script>`) sem injeção e contador
3→4, filtro do acervo (`Caminhoneiros` 1→2 com "Ver mais", `Todas` 8) e diálogo
de prévia com `Escape` e restauração de foco, com 0 erros de console ou rede.
A largura do selo no SVG da pranchona foi ampliada de `290` para `360` após a
inspeção visual apontar que o texto passava da borda direita. Não foram
executados lint, type-check nem auditoria axe/leitor de tela. Mantido
`noindex, nofollow` e escopo local.

## Estudos, Pesquisas e Dados Internacionais — Unificado (07/12/2026)

Pedido de Hamilton: substituir a primeira versão de Estudos e Pesquisas pela
página unificada que reúne os levantamentos nacionais do SOS Estradas (dados
PRF) e os relatórios globais de referência (ONU/OMS e ITF/OCDE), mantendo
cabeçalho e rodapé compartilhados do portal.
Rotas: `/sos-estradas/estudos-e-pesquisas/` e redirecionamento a partir de
`/estudos/`.

O protótipo em `design-references/studies.html` foi substituído pelo HTML
unificado (lido apenas como referência, sem executar seus scripts). Os módulos
`src/lib/studies-data.ts`, `src/lib/studies.ts`, `src/scripts/studies.ts`,
`src/styles/studies.css`, `src/pages/sos-estradas/estudos-e-pesquisas.astro` e
`tests/studies.test.mjs` foram atualizados para o novo modelo: hero com 4
atalhos (`Painel PRF`, `Estudos Nacionais`, `Estudos Internacionais`, `Imprensa`),
painel PRF 2017–2019 com barra de ações no rodapé, biblioteca de 6 estudos
nacionais com busca sem acento e 5 filtros (incluindo `Pedestres & Vítimas`),
seção internacional com 3 cards de contexto global e 3 relatórios (`ITF / OCDE 2021`,
`ONU / OMS 2018` e slot editorial `OMS 2023`) com resumo em português em
`<dialog>` e link oficial externo, banner de imprensa e enquete (`718` votos de
exemplo) + sugestão em memória.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX. Contadores fictícios de download foram substituídos por aviso
honesto de que os arquivos PDF ainda não estão conectados nesta prévia local.
O diálogo de resumo adapta-se ao tipo de item: estudos nacionais exibem o aviso
de PDF indisponível + cópia de citação; relatórios internacionais exibem as
badges de órgão/ano/idioma, cópia de citação e link externo (`target="_blank"`
com `rel="noopener noreferrer"`). O formulário de imprensa apenas confere o
preenchimento sem enviar e-mails; enquete e sugestão ficam apenas em memória.
Campos e controles começam `disabled` no HTML até o script instalar os handlers.

Validação: 44 testes Node passaram (`npm test`), `npm run build:demo` gerou 24
páginas e `npm run build` (fora do sandbox para resolver `estradas-headless.local`)
gerou 32 páginas. No navegador (`http://127.0.0.1:4330`), verificados o
redirecionamento `/estudos/` → `/sos-estradas/estudos-e-pesquisas/`, cabeçalho
e rodapé compartilhados, todas as 5 seções unificadas, larguras 320/768/1024/1440 px
sem overflow horizontal (incluindo tabela com rolagem interna e diálogos em
320 px), filtro `Pedestres & Vítimas` (estado vazio + reset para 6), busca sem
acento (`onibus`), alternador `Mortos / Feridos`, diálogos de resumo nacional e
internacional (`ITF / OCDE`) com `Escape` e restauração de foco, e enquete
(`718 → 719`), com 0 erros de console ou rede. Não foram executados lint,
type-check nem auditoria axe/leitor de tela. Mantido `noindex, nofollow` e
escopo local.

## Quem Somos — SOS Estradas (07/12/2026)

Pedido de Hamilton: implementar a página institucional "Quem Somos" do SOS
Estradas, mantendo cabeçalho e rodapé compartilhados do portal e aproveitando
as imagens existentes no projeto.
Rotas criadas: `/sos-estradas/quem-somos/` e redirecionamento a partir de
`/quem-somos/`.

O original foi preservado em `design-references/about.html` (lido apenas como
referência, sem executar seus scripts). Os arquivos criados são
`src/lib/about-data.ts` (3 KPIs, 4 pilares, 4 marcos da linha do tempo, 4
colaboradores permanentes com suas fotos reais em `public/images/collaborators/`,
2 entidades parceiras e 3 próximos passos), `src/lib/about.ts` (funções puras
testáveis), `src/scripts/about.ts` (linha do tempo, diálogo de perfil com link
real para `/colaboradores/[slug]/` e diálogo de colaboração sem `innerHTML`,
usando `textContent`), `src/styles/about.css` (CSS isolado com prefixo `abt-`)
e `tests/about.test.mjs`.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. Em vez dos avatares com iniciais do protótipo, os 4
colaboradores permanentes (`Fernando Pedrosa`, `Rodrigo Kleinübing`, `Fernando
Diniz` e `Rodolfo Alberto Rizzotto`) exibem suas fotos locais reais já
presentes em `public/images/collaborators/`, com ligação direta para suas
páginas de perfil em `/colaboradores/[slug]/`. Os botões dos pilares e dos
próximos passos levam às rotas reais já implementadas (`/sos-estradas/campanhas-educativas/`,
`/sos-estradas/estudos-e-pesquisas/` e `/pergunte-a-quem-entende/transporte-de-veiculos/`).
O formulário de colaboração apenas confere o preenchimento, sem enviar cadastro
ou e-mails. Campos e controles começam `disabled` no HTML até o script instalar
os handlers.

Validação: 51 testes Node passaram (`npm test`, incluindo 3 novos em
`tests/about.test.mjs`), `npm run build:demo` gerou 34 páginas e
`npm run build` (fora do sandbox para resolver `estradas-headless.local`) gerou
41 páginas. No navegador (`http://127.0.0.1:4330`), verificados o
redirecionamento `/quem-somos/` → `/sos-estradas/quem-somos/`, cabeçalho/rodapé
compartilhados, todas as 6 seções, carregamento das 4 fotos locais sem falhas,
larguras 320/768/1024/1440 px sem overflow horizontal (incluindo diálogos em
320 px), linha do tempo (`2016 – 2022` e `2023 – 2026`), diálogo de perfil de
Rodrigo Kleinübing com link `/colaboradores/kleinubing/` e `Escape`, e diálogo
de colaboração com HTML literal (`<b>Carlos</b>`) exibido com segurança sem
injeção, com 0 erros de console ou rede. Um conflito de especificidade no
`:hover` do botão ativo da linha do tempo (que clareava o fundo azul enquanto o
texto ficava branco) foi corrigido com `:not([aria-pressed=true])`. Não foram
executados lint, type-check nem auditoria axe/leitor de tela. Mantido
`noindex, nofollow` e escopo local.

## Menu principal e submenu SOS Estradas (07/12/2026)

Pedido de Hamilton: atualizar o menu principal compartilhado do protótipo do
Estradas conforme a imagem de referência, conectando os itens às páginas já
criadas no projeto e direcionando os demais para páginas de categoria.

Estrutura implementada em `src/lib/navigation.ts`, `src/layouts/PortalLayout.astro`,
`src/components/Icon.astro`, `src/styles/portal.css` e
`src/pages/categoria/[slug]/[...page].astro`:

- Itens de topo: **Home** (`/`), **Notícias** (`/categoria/noticias/`),
  **Informações das Estradas** (`/informacoes-das-estradas/`), **Pedágios**
  (`/pedagios/`), **SOS Estradas** (submenu em `<details>/<summary>`) e
  **Fale Conosco** (`/categoria/fale-conosco/`).
- Submenu **SOS Estradas** (13 itens na ordem de referência):
  - Páginas já existentes: **Quem Somos** (`/sos-estradas/quem-somos/`),
    **Campanhas** (`/sos-estradas/campanhas-educativas/`),
    **Colaboradores** (`/colaboradores/`), **Estatísticas e estudos internacionais**
    (`/sos-estradas/estudos-e-pesquisas/#internacionais`), **Estatísticas e estudos
    brasileiros** (`/sos-estradas/estudos-e-pesquisas/#estudos-nacionais`),
    **Estudos** (`/sos-estradas/estudos-e-pesquisas/`) e **Dia Mundial das Vítimas
    de Trânsito** (`/sos-estradas/campanhas-educativas/dia-mundial-em-memoria-das-vitimas/`).
  - Páginas de categoria: **Artigos**
    (`/categoria/artigos/`), **Destaques** (`/categoria/destaque/`, conectada à
    categoria existente no WordPress local), **Entrevistas**
    (`/categoria/entrevistas/`), **Estudos de terceiros**
    (`/categoria/estudos-de-terceiros/`), **PodCasts** (`/categoria/podcasts/`) e
    **S.O.S Notícias** (`/categoria/sos-noticias/`).

Decisões e limites: `mergeMenuCategories` garante que as categorias do menu que
ainda não existem no WordPress local (ou no modo demonstração) tenham suas
páginas de arquivo geradas em `/categoria/<slug>/` sem erro 404, exibindo o
estado vazio até que sejam criadas e alimentadas no WordPress. O submenu usa
`<details>` nativo (funciona mesmo sem JavaScript), fecha com `Escape`
restaurando o foco no gatilho, fecha ao clicar fora e evita conflito entre
`mouseenter` e clique no desktop.

Validação: 51 testes Node passaram (`npm test`, incluindo 4 em
`tests/navigation.test.mjs`), `npm run build:demo` gerou 33 páginas e
`npm run build` (fora do sandbox para resolver `estradas-headless.local`) gerou
40 páginas. No navegador (`http://127.0.0.1:4331`), verificados os 6 itens de
topo em linha única em 1440 px, os 13 itens do submenu **SOS Estradas**, fechamento
por `Escape` com retorno de foco, navegação 200 OK e estado ativo nas páginas
existentes e de categoria, e ausência de overflow horizontal em 1440, 1024, 768
e 320 px (incluindo menu mobile + submenu abertos em 320 px), com 0 erros de
console e 0 respostas 4xx/5xx. Após o teste, foi ajustado o handler de `mouseenter`
+ clique no `<summary>` para que clicar logo após passar o mouse não feche o
submenu. Não foram executados lint, type-check nem auditoria axe/leitor de tela.
Mantido `noindex, nofollow` e escopo local.


## Fale Conosco (08/12/2026)

Pedido de Hamilton: reproduzir o protótipo HTML da página **Fale Conosco**,
mantendo cabeçalho e rodapé compartilhados do portal e integrando-a ao projeto
local. Rota criada: `/fale-conosco/`, com o item **Fale Conosco** do menu
principal (`src/lib/navigation.ts`) atualizado de `/categoria/fale-conosco/`
para `/fale-conosco/`.

O HTML de referência foi arquivado em `design-references/contact.html` (lido
apenas como referência visual, sem executar seus scripts). Os arquivos criados
são `src/lib/contact-data.ts` (telefones de emergência, 5 assuntos de triagem,
domínios gratuitos bloqueados no SIPE, 3 canais diretos, 4 FAQs e botões de
redes), `src/lib/contact.ts` (funções puras testáveis de seleção de assunto,
validação de e-mail corporativo e validação completa do formulário),
`src/pages/fale-conosco.astro`, `src/scripts/contact.ts` (interações de cliente
sem `innerHTML`, usando `textContent` e progressive enhancement),
`src/styles/contact.css` (CSS isolado com prefixo `ctc-`) e
`tests/contact.test.mjs`, além da atualização em `tests/navigation.test.mjs`.

Decisões e limites: removidas a barra de apresentação, a moldura de celular e as
notas de UX do protótipo. Os botões de emergência usam links reais `tel:191`,
`tel:192` e `tel:193`. O widget simulado de Cloudflare Turnstile e o envio com
protocolo fictício do protótipo foram substituídos por comportamento honesto:
a página valida os campos localmente (incluindo a regra de e-mail corporativo
para `Pedágios / SIPE` e o limite de 1000 caracteres) e exibe o resumo do
encaminhamento previsto deixando claro que o serviço externo de envio e a
proteção anti-spam ainda não estão conectados. Os botões de redes sociais e
WhatsApp também informam que os canais externos não estão conectados no
laboratório local. O FAQ usa `<details>/<summary>` nativos e conecta às páginas
locais `/sos-estradas/campanhas-educativas/` e `/pedagios/`.

Validação: 55 testes Node passaram (`npm test`, incluindo 4 novos em
`tests/contact.test.mjs` e atualização em `tests/navigation.test.mjs`),
`npm run build:demo` gerou 33 páginas e `npm run build` (fora do sandbox para
resolver `estradas-headless.local`) gerou 40 páginas. No navegador
(`http://127.0.0.1:4330/fale-conosco/`), verificados o clique no link **Fale
Conosco** do menu principal (estado ativo e `aria-current="page"`), cabeçalho e
rodapé compartilhados, larguras 320/768/1024/1440 px com 0 overflow horizontal,
links `tel:` de emergência, triagem dos 5 assuntos, validação SIPE
(`teste@gmail.com` bloqueado e `comercial@transportadora.com.br` aceito),
atalho para Pergunte a Quem Entende, contador de caracteres, painel honesto
pós-validação + reset, cópia de e-mail, acordeão `<details>` e aviso de redes
sociais, com 0 erros de console e 0 requisições com erro. Não foram executados
lint, type-check nem auditoria axe/leitor de tela. Mantido `noindex, nofollow`
e escopo local.

## Git inicial, alinhamento de URLs e modo de homologação (08/12/2026)

Pedido de Hamilton: inicializar o versionamento Git do frontend Astro conectado ao
repositório `https://github.com/hamiltondosanjos/portal-estradas.git`, alinhar as
URLs de matérias e categorias com o padrão real de `estradas.com.br` (preservando
SEO para a futura migração) e preparar um build de homologação somente leitura
para `sosestradas.com.br` puxando as 50 notícias mais recentes de `estradas.com.br`.

Mudanças realizadas:
- **Git inicial (`main`):** configurado `user.name`/`user.email` locais, reforçado
  `.gitignore` (incluindo `.env*`, `*.pem`, `Thumbs.db` e `dist-staging/`), salvo
  commit inicial `00b9b6b` e enviado para `origin/main`.
- **URLs idênticas à produção:** conferido via `GET` público que `estradas.com.br`
  publica matérias na raiz (`/<slug>/`), categorias sem prefixo (`/noticias/`,
  `/sosestradas/artigos/`, `/sosestradas/s-o-s-noticias/`) e paginação em
  `/<categoria>/page/<n>/`. As rotas provisórias `src/pages/noticias/` e
  `src/pages/categoria/` foram substituídas pelo roteador único
  `src/pages/[...path].astro` (com lista de segmentos reservados para proteger
  páginas fixas), e `src/lib/category-archive.ts`, `src/lib/navigation.ts` e os
  componentes (`NewsCard`, `Sidebar`, `CategorySidebar`, `FeaturedComment`) foram
  atualizados para usar `postUrl` e `categoryPath`/`categoryUrl`.
- **Modo de homologação somente leitura (`npm run build:staging`):** criado
  `scripts/staging.mjs` (`ESTRADAS_STAGING=true`, `ESTRADAS_MAX_POSTS=50`) com
  allowlist estrita em `src/lib/wordpress.ts` (`http://estradas-headless.local`
  por padrão ou `https://estradas.com.br` somente em staging), `method: 'GET'`,
  `redirect: 'error'`, reaproveitamento de `yoast_head_json` sem requisições extras
  por post e comunidade/contexto desativados em staging (pois os plugins próprios
  existem apenas no LocalWP).
- **Blindagem de SEO:** adicionado `public/robots.txt` (`Disallow: /`) somado ao
  `<meta name="robots" content="noindex, nofollow">` em todas as páginas, e faixa
  de ambiente atualizada em `PortalLayout.astro` para indicar homologação.

Validação: 58 testes Node passaram (`npm test`), `npm run build:demo` gerou 32
páginas em `dist-demo/`, e `npm run build:staging` (fora do sandbox para consultar
`https://estradas.com.br/wp-json/wp/v2/` em `GET` público) gerou 116 páginas em
`dist-staging/` (50 matérias na raiz + arquivos de categoria e páginas fixas),
empacotado também em `outputs/sosestradas-homologacao.zip` para upload no hPanel.
Não foram executados lint, type-check nem auditoria axe. Nenhuma escrita foi feita
no site, banco ou Yoast de produção.

## 11/12/2026 — Consentimento local do Estradas

O laboratório passou a usar a faixa do plugin Consentimento Estradas 0.2.0.
O `PortalLayout.astro` monta a interface na capa e nas matérias. A pasta
`public/estradas-consent/` contém os mesmos arquivos da versão instalada no
WordPress. O proxy de desenvolvimento `/consent-api` consulta a configuração e
envia autorizações ao LocalWP. A barra de desenvolvimento do Astro está
desativada porque cobria um dos botões da faixa. O build estático precisa de um
proxy equivalente para executar o fluxo.

No Chrome isolado, ignorar e recusar mantiveram o rastreamento desligado.
A autorização só ativou o simulador após a confirmação do WordPress. A recarga
e a visita à matéria preservaram as escolhas. A matriz foi cruzada com a
tabela de consentimento no LocalWP. A coleta real depende de GTM e GA4 isolados.
Os 58 testes do Astro, o build de demonstração (32 páginas) e o build local
(39 páginas) passaram.

As instruções de instalação, os testes e as evidências estão no repositório
`D:\Trabalhos\consentimento-cookies`, em `README.md` e `tasks/todo.md`.

## 11/12/2026 — Central de preferências do consentimento

O layout local passou a carregar o plugin Consentimento Estradas 0.3.0.
A central permite personalizar as categorias, rever a escolha pelo acesso
persistente e revogar análise. O mesmo módulo mantém os serviços desligados
até a confirmação da autorização pelo LocalWP. Na revogação, o bloqueio vale
na página aberta e o envio pendente pode ser repetido com a mesma chave.

O Chrome isolado verificou teclado, larguras de 320 a 1440 px, persistência
na capa e na matéria, perda de conexão e reenvio. O WP-CLI confirmou uma linha
por concessão ou revogação testada. Os 58 testes do Astro, o build de
demonstração (32 páginas) e o build local (39 páginas) passaram. As evidências
estão em D:\Trabalhos\consentimento-cookies\tasks\todo.md. O laboratório usa
a simulação enquanto aguarda o destino GA4 isolado. A escolha vale 6 meses
desde a última decisão explícita e cada registro fica 12 meses no WordPress.
O Chrome verificou as regras do aviso e as escolhas da 0.2.0. A limpeza do
WordPress foi testada em uma tabela temporária.

## 15/12/2026 — Instalação da skill UI UX Pro Max

A skill solicitada foi instalada na raiz do workspace em `.agents/skills/ui-ux-pro-max`, com arquivos do [repositório oficial](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). O script local de busca retornou uma orientação sobre foco de teclado. A validação desta entrega se limitou à skill instalada.

## 15/12/2026 — Refinamento tipográfico e visual editorial (UI/UX Pro Max)

Pedido de Hamilton: revisar o layout atual com apoio da skill `ui-ux-pro-max` para
reduzir a aparência genérica e dar um ar mais sofisticado ao portal, mantendo as
cores oficiais (`#002e8c` e `#ffcc00`) e testando uma nova combinação tipográfica.

Mudanças realizadas:
- **Tipografia local sem CDN (`package.json`, `src/layouts/PortalLayout.astro`):**
  instalados `@fontsource/plus-jakarta-sans` (600/700/800 para manchetes, títulos,
  menu e botões) e `@fontsource/ibm-plex-sans` (400/500/600/700 para corpo, leitura
  e metadados com `font-variant-numeric: tabular-nums`). Os arquivos `.woff2` são
  empacotados diretamente em `_astro/`, mantendo zero requisições externas.
- **Acabamento editorial e micro-interações (`src/styles/portal.css`):**
  - Escala mais legível em metadados, resumos de cards (`0.875rem`), sidebar e rodapé;
    `text-wrap: balance` em títulos (`h1`, `h2`, `h3`).
  - Cabeçalho com gradiente sutil da marca, banner `2030 SOS` com filete amarelo
    translúcido (substituindo a borda `#829048`), dropdown com sombra sutil e busca
    alargada (`276px`) com `:focus-within`.
  - Mosaico hero com gradiente fotográfico mais limpo e borda interna discreta;
    cards do feed com elevação/borda sutil e zoom suave na miniatura no hover.
  - Transições padronizadas (`180ms cubic-bezier(.22, 1, .36, 1)`), respeitando
    `prefers-reduced-motion: reduce`.
  - Acabamento editorial em Voz da Estrada, citações (`blockquote`), sidebar e
    quadro **Informações da matéria** (filetes internos com `box-shadow: inset`
    para evitar ganchos nos cantos arredondados) e faixa "Na sua rota" sem barra
    de rolagem nativa visível no celular.
- **Padronização de todas as páginas especiais (`src/styles/*.css`):** alinhadas
  as 11 folhas de estilo isoladas (`about.css`, `ask-expert.css`,
  `campaign-detail.css`, `campaigns.css`, `collaborator-profile.css`,
  `collaborators.css`, `contact.css`, `highway-guide.css`, `studies.css`,
  `tolls.css` e `victims-day.css`) ao mesmo sistema: removidas sobrescritas de
  `system-ui`, aplicado `var(--font-heading)` em botões/abas/badges/KPIs,
  `font-variant-numeric: tabular-nums` em números/tabelas/telefones, transições
  `var(--dur) var(--ease)`, hover suave com `var(--shadow-card-hover)`, filetes
  internos com `box-shadow: inset` e suporte a `prefers-reduced-motion`.
- **Transições suaves e zoom editorial de imagens (`portal.css`, `campaigns.css`,
  `contact.css`):** definida escala de 3 tempos em `:root` (`--dur-fast: 150ms`
  para clique `:active`, `--dur: 240ms` para cores/bordas/fundos/elevação em
  botões, links e `<summary>` via `:where(a, button, summary)`, e
  `--dur-media: 550ms` com `--ease-media: cubic-bezier(.16, 1, .3, 1)` para zoom
  suave `scale(1.04)` em imagens de capa, feed e vitrine de campanhas). Sob
  `prefers-reduced-motion: reduce`, apenas movimentos espaciais/zoom são
  desativados, preservando transições suaves de cor.
- **Documentação para futuras páginas:** adicionada a seção **Padrão obrigatório
  para novas páginas** em `estradas-astro/DESIGN.md` e atualizada a seção
  **6. Design** em `AGENTS.md`, garantindo que toda nova página já nasça com esse
  acabamento.

Decisões e limites: preservadas integralmente a paleta da marca, o logotipo oficial,
as regras de acessibilidade (foco visível e alvos mínimos de 44 px) e o CSS isolado
das páginas especiais (`guide-*`, `collab-*`, `.profile-page`, `toll-*`, `abt-*`,
`ctc-*`). Nenhuma alteração foi feita no site publicado ou no WordPress.

Validação: 58 testes Node passaram (`npm test`), `npm run build:demo` gerou 33
páginas e `npm run build` (fora do sandbox para resolver `estradas-headless.local`)
gerou 40 páginas. No navegador (`http://127.0.0.1:4321`), conferidos Home, Matéria
e Categoria em 1440, 1024, 768 e 320 px com 0 overflow horizontal, 0 erros de
console e carregamento local dos 7 arquivos `.woff2` (HTTP 200, sem CDN externo).
Não foram executados lint, type-check nem auditoria axe/leitor de tela. Mantido
`noindex, nofollow` e escopo local.

## 15/12/2026 — Acesso direto ao Guia de Rodovias

Hamilton pediu que **Informações das Estradas** abrisse o guia de São Paulo sem
exibir a tela intermediária de redirecionamento. `src/lib/navigation.ts` define
o destino usado pelo menu e pelo rodapé. `GuideHeader.astro` define o link no
caminho de navegação do guia. Os dois apontam para
`/informacoes-das-estradas/sao-paulo/`. O endereço abreviado continua redirecionando
para São Paulo para preservar links antigos.

Os 58 testes Node passaram. `npm run build:demo` gerou 32 páginas e
`npm run build` com o WordPress local gerou 39. No Chrome, na prévia local da
porta 4321, o clique abriu o guia diretamente com HTTP 200 em 320, 768, 1024 e
1440 px, sem rolagem horizontal, erros ou avisos no console. A página manteve
`noindex, nofollow`.

## 15/12/2026 — Guia nacional e páginas das 27 UFs

Hamilton pediu a reprodução local de todas as páginas de **Informações das
Estradas**, usando o layout de São Paulo e preservando as URLs publicadas. A
coleta de 15/12/2026 usou GET no [índice público do Estradas](https://estradas.com.br/informacoes-das-estradas-brasileiras/)
e nas páginas indicadas por ele. Os endereços foram comparados com a URL
canônica de cada página. Produção e WordPress local foram usados em leitura.

- `src/lib/highway-guide-published.json` guarda a origem e a data da coleta,
  os caminhos, os textos e os links editoriais filtrados. Duas fotos da fonte
  são servidas de `public/images/guia-rodovias/`. A data da coleta não confirma
  a atualidade de cada contato ou condição de tráfego.
- `src/pages/[...path].astro` gera a página nacional e um HTML por UF. O caminho
  de Alagoas continua `/informacoes-das-estradas-brasileiras/info-alagoas/` e o
  de São Paulo é `/informacoes-das-rodovias-e-estradas-de-sao-paulo/`. Os aliases
  identificados apontam direto para a URL final. A prévia usa `noindex, nofollow`.
- `HighwayGuide.astro` reaproveita os cartões, abas, busca, barra de estados e
  rodapé regional. Os links funcionam sem JavaScript. A transição do Astro
  carrega o próximo estado quando escolhido e atualiza a URL e o histórico.
  A lista de emergência nacional usa os números do [guia da PRF](https://www.gov.br/prf/pt-br/noticias/nacionais/cartilha-mercosul-2023-versao-6-0-portugues.pdf#page=30).
  Os relatos ilustrativos ficam em São Paulo e o formulário das UFs é local.

Validação na prévia em `http://127.0.0.1:4321` com 58 testes Node, 87 páginas no
build de demonstração e 94 no build com o WordPress local. As 27 páginas
estaduais responderam HTTP 200 com a URL canônica esperada. Os 27 aliases
publicados identificados foram conferidos separadamente. No Chrome, a navegação
pelo menu, troca de UF e Voltar funcionaram em 320, 768, 1024 e 1440 px, sem
rolagem horizontal após a transição e sem erros ou avisos no console. Também
conferidos o acesso direto, a busca, o seletor e o conteúdo com JavaScript
desativado. Todas as 27 UFs foram abertas diretamente em 320 px, sem rolagem
horizontal, erros no console ou requisições do navegador ao site publicado.

## 15/12/2026 — Texto de abertura da página nacional do guia

`HighwayGuide.astro` exibe a mensagem fornecida por Hamilton abaixo do título de
**Informações das Estradas Brasileiras**, na página sem UF selecionada.
Passaram os 58 testes e os builds de demonstração e com o WordPress local.
O texto foi conferido na prévia local em 320, 768, 1024 e 1440 px, sem rolagem
horizontal nem avisos ou erros no console.

## 15/12/2026 — Campanhas e materiais publicados do SOS Estradas

Hamilton pediu todas as campanhas com as imagens do site publicado para revisar
o layout na prévia local. A coleta por GET da [vitrine publicada](https://estradas.com.br/campanhas/)
e do sitemap de páginas confirmou 15 campanhas e 15 páginas de materiais.

- `CampaignIndex.astro` mantém a estrutura da vitrine, com destaque, busca e
  filtros. As miniaturas e a capa são do Estradas. Os cartões levam à campanha
  e à página de materiais de cada uma.
- `CampaignPublication.astro` reutiliza o layout de detalhe para o conteúdo
  editorial e para os materiais. `campaigns-published.json` guarda texto e
  marcação filtrados, URLs de origem, datas e referências de mídia. As 94 imagens
  em `public/images/campanhas/` são cópias WebP locais, com as proporções de origem.
- Os 30 caminhos publicados são gerados pelo Astro. `/campanhas/` é o endereço
  canônico da vitrine. O caminho local anterior e as duas páginas antes usadas
  como modelo continuam acessíveis e exibem a publicação correspondente.
- As peças de cada kit apontam para os arquivos do Estradas e só são abertas
  por ação do visitante. O cadastro de apoiadores continua sendo uma prévia
  com validação local. O laboratório segue com `noindex, nofollow`.

Os 59 testes Node passaram. O build de demonstração gerou 119 páginas. O build
com o WordPress local gerou 126. Na porta 4321, conferidos HTTP 200 nas 30 rotas
e nas 94 imagens e resposta de arquivo nos 78 links de materiais públicos.
No Chrome, busca e navegação vitrine → campanha → materiais em 320, 768, 1024
e 1440 px. As 30 páginas abriram a 320 px sem rolagem horizontal, erros ou avisos
no console e sem requisições automáticas do navegador à produção.

## 15/12/2026 — Layout interno das campanhas retomado do modelo anterior

Hamilton pediu que as campanhas voltassem ao modelo visual da Mega-Sena no
Trânsito, conforme o print fornecido. `CampaignPublication.astro` reaproveita
o destaque com arte lateral, a faixa de destaques, o editorial, a chamada final
e o CSS da versão anterior. `CampaignParticipation.astro` traz de volta os
blocos de apoiadores, enquete e comentários como demonstrações em memória.
Os exemplos do protótipo aparecem somente na Mega-Sena.

`CampaignDownloads.astro` apresenta os cartões na própria campanha e na página
de materiais. A ampliação abre a imagem local. Os links de arquivo vêm das
páginas publicadas, e o filtro de versões só aparece quando ambas existem.
A Mega-Sena apresenta os quatro arquivos RAR da fonte. O botão da central leva
à página de materiais. Os atalhos de compartilhamento usam a URL pública da
respectiva campanha. Os caminhos, as imagens da fonte e `noindex, nofollow`
foram preservados.

Passaram 60 testes Node, o build de demonstração (119 páginas) e o build com
WordPress local (126 páginas). Na porta 4321, foram conferidas as 30 páginas
e a correspondência dos 78 links de arquivos. No Chrome, foram testados o
atalho para a central, os filtros, a ampliação e o retorno de foco em 320,
768, 1024 e 1440 px. As 30 páginas abriram em 320 px sem rolagem horizontal
nem avisos ou erros no console.

## 15/12/2026 — Perfis publicados dos colaboradores na homologação

O quadro local em `/colaboradores/` continua com seis pessoas. A página de
Rodolfo Rizzotto serviu de modelo visual. Os cinco outros perfis usam as fotos
locais existentes e agora apresentam biografia, trajetória e especialidades
com base no [quadro publicado do Estradas](https://estradas.com.br/colaboradores-sos-estradas/).
`src/lib/collaborators-published.json` registra a data da consulta, os endereços
originais e as informações apresentadas na homologação.

Os 15 links de Fernando Pedrosa, Jack Szymanski e Rodrigo Kleinübing levam às
publicações listadas nas respectivas páginas públicas. O rótulo da seção descreve
a lista da fonte sem atribuir autoria. Rodrigo também apresenta as três obras
citadas em sua biografia, com capas ilustrativas. Fernando Diniz e Francisco
Garonce não tinham publicações listadas nas páginas consultadas. Os exemplos
do Rodolfo seguem identificados e o formulário de perguntas roda em memória.
A consulta à produção ocorreu somente por GET. A homologação continua com
`noindex, nofollow`.

Passaram os 61 testes Node, o build de demonstração (119 páginas) e o build
com WordPress local (126 páginas). No Chrome, o quadro e os seis perfis
foram conferidos em 320, 768, 1024 e 1440 px, sem rolagem horizontal, avisos
ou erros no console. Também foram testados os filtros, os diálogos e a
navegação do quadro para o perfil. Os cinco perfis de referência e os 15
destinos públicos retornaram HTTP 200.

## 15/12/2026 — Estudo sobre a Lei do Tempo de Direção

Hamilton pediu uma página editorial para o estudo sobre pontos de parada, com
o mesmo acabamento da homologação e acesso pelo link da matéria, sem entrada
no menu. A nova rota local usa o caminho publicado
`/estudo-nao-faltam-paradas-para-cumprimento-da-lei-do-tempo-de-direcao/`.

A página destaca o levantamento de 2012, explica como o SOS Estradas chegou
aos números e reúne os principais resultados e as propostas da época. A foto
e o PDF originais foram consultados por GET e são servidos pelo Astro local.
O layout compartilhado mantém `noindex, nofollow`.

Fonte: [página original do estudo no Estradas](https://estradas.com.br/estudo-nao-faltam-paradas-para-cumprimento-da-lei-do-tempo-de-direcao/),
consultada em 15/12/2026.

Passaram 61 testes Node, o build de demonstração (120 páginas) e o build
com WordPress local (127 páginas). No Chrome, a rota da homologação foi
conferida em 320, 768, 1024 e 1440 px, sem rolagem horizontal nem avisos ou
erros no console. O atalho de resultados funcionou nos quatro tamanhos.
O arquivo baixado no Chrome tem o mesmo SHA-256 do PDF original.

## 15/12/2026 — Ajuste da logomarca do cabeçalho

A logomarca do cabeçalho compartilhado foi reduzida em 10% no CSS, com
altura proporcional à imagem original. A largura passou de 320 para 288 px
em telas acima de 900 px e de 280 para 252 px até 900 px. O seletor da
redução se aplica ao cabeçalho.

Passaram os 61 testes Node, o build de demonstração (121 páginas) e o build
com WordPress local (128 páginas). Na página inicial local, foram conferidas
as larguras de 320, 768, 1024 e 1440 px, sem rolagem horizontal nem avisos ou
erros no console. A página manteve `noindex, nofollow` nas quatro larguras.

## 15/12/2026 — Espaço do aviso de cookies no rodapé

O Astro local montava o plugin de consentimento 0.4.0 depois do rodapé. O
espaço reservado para os controles flutuantes aparecia sobre o fundo claro da
página. A montagem foi movida para dentro do rodapé, de modo que a reserva
tenha o mesmo fundo e mantenha os links finais acessíveis. Os estilos
editoriais do rodapé foram limitados às suas seções para preservar a
aparência do aviso e da central.

No Chrome, a área após o rodapé ficou em 0 px nas larguras de 320, 768, 1024
e 1440 px, com a faixa aberta, após recusar e com uma aceitação de teste
salva. A matéria também foi verificada em 390 px. Passaram os 61 testes
Node e os builds de demonstração e do WordPress local, com 121 e 128
páginas, respectivamente.

## 15/12/2026 — Segunda redução da logomarca do cabeçalho

A logomarca do cabeçalho compartilhado foi reduzida em mais 10% sobre as
larguras anteriores. O CSS passou de 288 para 259,2 px em telas acima de
900 px e de 252 para 226,8 px até 900 px, com altura proporcional.

Passaram os 61 testes Node e os builds de demonstração (121 páginas) e com
WordPress local (128 páginas). A página inicial foi conferida em 320, 768,
1024 e 1440 px, sem rolagem horizontal, avisos ou erros no console e com
`noindex, nofollow`.


## 15/12/2026 — Banner 2030 SOS em telas pequenas

O banner 2030 SOS do cabeçalho fica oculto até 600 px. No Chrome, a regra
foi conferida em 320, 390, 600, 601, 768, 1051 e 1440 px. Passaram os 61
testes Node e os builds de demonstração e com WordPress local.


## 15/12/2026 — Acesso direto às informações de cada estado

Os links de UF do cabeçalho, do seletor e do rodapé levam à seção de
informações do estado, abaixo dos contatos nacionais. A aba Órgãos Oficiais
abre quando está disponível. A âncora mantém a seção abaixo do menu fixo.

No Chrome a 390 px, foram conferidos Alagoas pela faixa de estados, São
Paulo pelo seletor e Alagoas pelo rodapé usando Enter. Passaram os 61
testes Node e os builds de demonstração e com WordPress local.

## 15/12/2026 — Rolagem suave até as informações de cada estado

Ao escolher uma UF pela faixa, pelo seletor ou pelo rodapé, o guia conclui
a transição entre páginas e rola suavemente até a seção do estado. O foco
acompanha a navegação e o endereço mantém a âncora `#informacoes-do-estado`.
Com a preferência por movimento reduzido, a seção abre diretamente.

No Chrome, a rolagem foi conferida em 320, 768, 1024 e 1440 px, sem rolagem
horizontal nem avisos ou erros no console. A 390 px, foram verificados o
seletor por teclado, o rodapé, o link direto, a volta pelo histórico e o
movimento reduzido. Passaram os 61 testes Node, o build de demonstração
(121 páginas) e o build com WordPress local (128 páginas).

## 15/12/2026 — Rolagem suave na prévia com movimento reduzido

Hamilton reproduziu o salto no navegador integrado. Tanto ele quanto o
Chrome sinalizavam movimento reduzido, e a versão anterior seguia direto à
âncora nesse modo. O guia agora oferece **Ativar rolagem suave** junto ao
seletor de estados quando essa preferência geral está ativa. A escolha fica
salva por endereço local no navegador e se aplica ao guia. A rolagem dura
cerca de 650 ms e pode ser interrompida por teclado, mouse ou toque.

Foram medidas posições intermediárias no navegador integrado e no Chrome
em 320, 768, 1024 e 1440 px. Também foram conferidos o seletor, o rodapé, a
ativação pelo teclado na mesma página e o acesso direto com a opção
desligada. Os 61 testes Node e os builds de demonstração (121 páginas) e
WordPress local (128 páginas) passaram. O Astro emite um aviso em modo dev
ao detectar movimento reduzido.

## 15/12/2026 — Publicação para revisão do Rodolfo

A versão atual do Astro foi publicada em [sosestradas.com.br](https://sosestradas.com.br/),
o endereço de homologação confirmado por Hamilton. A publicação é estática e
usa as 50 notícias mais recentes da API pública de Estradas.com.br consultadas
por GET durante o build. Comentários e enquetes ao vivo continuam indisponíveis
na homologação. O perfil do Rodolfo está em `/colaboradores/rodolfo/`.

O pacote local `outputs/sosestradas-homologacao-2026-12-15.zip` contém 205
páginas. Os três redirecionamentos gerados pelo Astro receberam `nofollow`
no HTML do pacote para completar `noindex, nofollow`. O `robots.txt` continua
com `Disallow: /`. No servidor, a preparação reaproveitou os ativos e a
configuração do Consentimento Estradas 0.5.1 já em uso, com a API em
`wp-homolog.sosestradas.com.br`. A versão anterior ficou na pasta
`.astro-deploy-2026-12-15/previous`, fora de `public_html`.

Passaram os 61 testes Node e os builds de demonstração (121 páginas), local
(128) e de homologação (205). No Chrome, a capa, o perfil do Rodolfo e o guia
foram conferidos em 320, 768, 1024 e 1440 px, sem rolagem horizontal nem
avisos ou erros no console. A central de preferências abriu e foi fechada sem
gravar uma escolha. A configuração de consentimento retornou HTTP 200 para a
origem da homologação. Também foram confirmados por GET a matéria da capa,
a nova página do estudo sobre paradas e o PDF associado.

## 16/12/2026 — Contatos de emergência antes do rodapé do guia

O bloco **Emergência 24h** fica depois dos relatos dos motoristas e antes do
rodapé **Guia de Rodovias por Estado**. A ordem está no componente compartilhado
pelas 27 UFs, com os quatro links de telefone e seus botões de cópia.

Os 61 testes Node passaram. Os builds de demonstração (121 páginas) e do
WordPress local (128 páginas) passaram, e o HTML gerado de cada UF foi conferido
nos dois builds. No Chrome, Acre foi conferido em 320, 768, 1024 e 1440 px sem
rolagem horizontal, e o Distrito Federal foi conferido após a troca de estado.
O console registrou o aviso do Astro em modo dev sobre movimento reduzido.
## Enquetes v1 no Portal Astro — 12/12/2026

A capa lê as enquetes marcadas como **Home**. A Central em **/enquetes/**
lista as marcadas como **Central**, com uma página em **/enquetes/{slug}/**
para cada enquete pública. Uma matéria usa somente os vínculos publicados nos
campos REST do WordPress e respeita o modelo visual selecionado no bloco.
Comentários, reações, o destaque editorial e a enquete legada da sidebar de
categorias continuam a usar o plugin Comunidade Estradas.

O WordPress local é a fonte das opções, votos e resultados. O Astro gera a
página estática, consulta o estado da votação quando o formulário aparece e
envia as escolhas pelo proxy local **/polls-api**. O proxy usa somente o
namespace de enquetes do LocalWP e mantém o cookie de votação na mesma origem
do portal. O componente só apresenta resultados quando o servidor os autoriza.
As páginas mantêm **noindex, nofollow**. Os links sociais usam a URL canônica
fornecida pelo plugin, que depende de **ESTRADAS_ENQUETES_PORTAL_URL** para
apontar ao endereço público correto.

O modo demo e o build de homologação de leitura não consultam o plugin de
enquetes. A coleta opcional aguarda o sinal de consentimento analítico do
portal. A verificação Turnstile é carregada quando o WordPress exige o desafio
e fornece uma chave pública. A integração com o consentimento real, o desafio
Turnstile real e a conferência visual no navegador permanecem pendentes.

A validação local passou com 66 testes Node, build normal com LocalWP e build
de demonstração. Um build com vínculo de matéria simulado na resposta da API
confirmou que o quadro aparece uma vez, com o modelo e ID editorial corretos,
e fica ausente na matéria sem vínculo. O ensaio HTTP com a enquete sintética
do LocalWP confirmou resultado privado antes de votar (403), um voto aceito
(201), cookie HttpOnly, resultado autorizado (200), replay sem duplicação (200)
e recusa de voto duplicado (409). O WordPress local reteve um voto na enquete
sintética preexistente. A ferramenta de navegador não ficou disponível para a
conferência visual.

## 18/12/2026 — Enquetes da homologação ligadas ao plugin Estradas Enquetes

Pedido de Hamilton (Etapa 3 do lançamento): a homologação em
[sosestradas.com.br](https://sosestradas.com.br/) passou a mostrar as enquetes do
plugin **Estradas Enquetes 1.0.0** instalado em `wp-homolog.sosestradas.com.br`.
As notícias continuam vindo de `estradas.com.br` só por GET.

- **Endereço da API num só lugar:** `src/lib/polls-config.ts` lê
  `ESTRADAS_POLLS_API_ORIGIN`. O `scripts/staging.mjs` define o padrão
  `https://wp-homolog.sosestradas.com.br`. Em 01/01/2027 basta trocar essa
  variável para o WordPress de produção. Sem a variável, o modo local usa o
  LocalWP pelo proxy `/polls-api`; o modo demo não consulta a rede.
- **Cliente (`src/lib/poll-client.ts`):** tempo-limite de 10 s, cookie do
  votante (`credentials: 'include'`), chave `X-Estradas-Idempotency-Key` e
  mensagens amigáveis em `pollErrorMessage` para 400, 403, 404, 409, 429
  (com `Retry-After`), 503, falha de rede e tempo esgotado.
- **Componente `LivePoll.astro`:** escolha única (rádio), múltipla com limite
  (as caixas extras travam no máximo) e enquete com imagens em grade. Mostra
  a regra de visibilidade dos resultados, recusa o segundo voto e não quebra a
  página quando a API cai.
- **Páginas:** a capa usa `surface=home`; a Central `/enquetes/` usa
  `surface=hub` com as enquetes interativas; `/enquetes/{slug}/` usa o canonical
  e o Open Graph da API e mantém `noindex, nofollow` (o `robots` da API só valerá
  num build de produção). O quadro de enquete da matéria fica desligado na
  homologação porque notícias e enquetes vêm de WordPress diferentes.
- **Consentimento 0.5.4:** aplicado o patch preparado no repositório do
  consentimento e os quatro ativos 0.5.4, idênticos aos já publicados, para a
  nova publicação não voltar à 0.4.0.
- **Git:** branch `feature/enquetes-estradas-enquetes`. O primeiro commit
  registra o trabalho de 11 a 16/12 que estava só na pasta; depois vêm a
  integração v1 de 12/12, o consentimento e as enquetes.

Enquetes fictícias criadas no wp-homolog (IDs 1, 2 e 3, com três imagens de
teste): `teste-trecho-ferias` (única, Home e Central, resultado após o voto),
`teste-melhorias-rodovias` (múltipla até 2, Central, resultado sempre visível)
e `teste-tipo-de-parada` (com imagem, Central, resultado no encerramento).

Validação: 78 testes Node passaram, `npm run build:demo` gerou 122 páginas e
`npm run build:staging` gerou 209. O `npm run build` local não foi executado
nesta etapa. A versão anterior do site ficou em
`.astro-deploy-2026-12-18/previous`, fora de `public_html`. No Chrome, em
`sosestradas.com.br`, um voto foi feito em cada enquete pela interface; os
resultados apareceram conforme a regra de cada uma, o segundo voto foi recusado
com HTTP 409 (`poll_already_voted`) e o botão sumiu ao recarregar. A contagem no
banco das enquetes bateu com a API (1 voto em cada; 2 seleções na múltipla).
Capa, Central e as três páginas abriram em 320, 768, 1024 e 1440 px sem rolagem
horizontal e com `noindex, nofollow`, e o console ficou sem erros após a
correção de uma recursão no rastreamento encontrada no primeiro teste.
Não foram executados lint, type-check nem auditoria axe.

## 18/12/2026 — Capa e Central com a lista de enquetes ao vivo (opção B)

Hamilton escolheu que uma enquete nova apareça na hora na Capa e na Central,
sem novo build. `PollFeed.astro` envolve as duas listas: o HTML gerado no
build continua como conteúdo inicial e como reserva, e o navegador consulta
`GET /polls?surface=home|hub` (`fetchPollList` em `src/lib/poll-client.ts`,
sem cookie, até 5 páginas de 50). Enquetes novas são montadas por
`src/lib/poll-card.ts` com o mesmo HTML de `LivePoll.astro` (texto sempre via
`textContent`). Enquetes que saem da lista deixam a página. Se a API falhar, a
lista do build permanece. A página própria `/enquetes/{slug}/` continua gerada
no build; enquanto ela não existir, o cartão da enquete nova não mostra o link
"Ver enquete" e o voto acontece no próprio cartão.

Validação: 81 testes Node passaram, `npm run build:demo` gerou 122 páginas e
`npm run build:staging` 209. Antes de publicar, a versão no ar foi copiada para
`.astro-deploy-2026-12-18/previous-etapa3-a`. Depois da publicação foi criada no
wp-homolog a 4ª enquete fictícia (`teste-free-flow`, Home e Central). No Chrome
ela apareceu na Capa e na Central sem novo build, sem link para página própria
(que responde 404 até o próximo build), recebeu um voto pela interface e o
banco registrou 1 voto, igual à API. Capa e Central abriram em 320, 768, 1024 e
1440 px sem rolagem horizontal, com `noindex, nofollow` e console sem erros. A
reserva com a API fora do ar foi coberta só pelos testes Node, não no navegador.

## 18/12/2026 — Mensagem "Votação indisponível no momento" quando a API de enquetes cai (ajuste D2)

**Pedido:** na bateria da Etapa 4, com o plugin Estradas Enquetes desativado, cada cartão mostrava "Esta enquete não está mais disponível.". Isso engana o leitor, porque a enquete continua existindo; o que caiu foi o serviço.

**O que mudou**
- `src/lib/poll-client.ts`: o novo `apiErrorCode(status, code)` só aceita ao pé da letra os códigos do próprio plugin (`poll_*`). Os demais casos viram `poll_service_unavailable`:
  - rota inexistente (`rest_no_route`, plugin desativado);
  - 404 sem JSON do plugin;
  - `wp_die` 500 ("Error establishing a database connection");
  - 502/503 de proxy.
- `src/lib/poll-contract.ts`: as mensagens de serviço fora do ar, falha de rede e tempo esgotado começam com **"Votação indisponível no momento"**. A mensagem "Esta enquete não está mais disponível." fica só para `poll_not_found`, que o plugin devolve quando a enquete foi excluída.
- `src/scripts/live-poll.ts`: o botão de tentar de novo também aparece para `poll_service_unavailable`.
- `tests/polls.test.mjs`: novo teste cobre plugin desativado, 404 HTML, `wp_die` 500, 502, 503 do plugin e falha de rede. Também confirma que `poll_not_found` continua com a mensagem de enquete inexistente.

**Validação executada**
- `npm test`: 82/82.
- `npm run build:demo`: 122 páginas.
- `npm run build:staging`: 217 páginas; os redirecionamentos `estudos`, `quem-somos` e `sos-estradas` foram ajustados para `noindex, nofollow` depois do build.
- Publicação em sosestradas.com.br com backup da versão anterior em `.astro-deploy-2026-12-18/previous-d2`.
- Chrome:
  - bloqueei as chamadas para a API de homologação dentro da página, em dois modos (404 `rest_no_route` e falha de rede);
  - Capa e Central em 375 e 1440 px mantiveram a lista publicada (`build`), sem campos de voto ativos e sem overflow, mostrando "Votação indisponível no momento…";
  - sem bloqueio, voltaram a `live`;
  - o console da aba ficou sem erros.

**Observação:** agora o build gera página própria (`/enquetes/teste-e4-*/`, com `noindex, nofollow`) para as enquetes de teste da Etapa 4. A Capa e a Central não as listam, porque elas não estão marcadas em Home nem em Central.

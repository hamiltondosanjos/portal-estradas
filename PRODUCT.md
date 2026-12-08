# Estradas — laboratório local

Fonte: decisão do usuário nesta conversa em 02/12/2026 e README.md atual.

O usuário é iniciante e quer aprender WordPress Headless: WordPress como painel de publicação e Astro como frontend. O layout genérico provisório foi aceito para explorar esse fluxo.

O laboratório permite consultar cinco notícias recentes na home, navegar pelas categorias com paginação e abrir todas as notícias locais. A integração lê somente http://estradas-headless.local/wp-json/wp/v2/ e recusa redirecionamentos.

A demonstração é explícita, usa textos fictícios sem rede e abre em http://127.0.0.1:4322 após `npm run build:demo` e `npm run preview:demo`. Não serve como fallback silencioso da API.

Produção, Yoast de produção, DNS, banco e hospedagem estão fora de escopo. Não fazer deploy. As páginas têm `noindex, nofollow`.

Sucesso nesta etapa: entender o papel de cada arquivo, navegar pela demonstração e, com LocalWP ligado, validar uma notícia real do WordPress local. A versão estática exige nova geração para refletir alterações.

Em 02/12/2026 foram importadas cinco notícias públicas reais e sete imagens para o WordPress local, sem copiar o banco de produção. Imagens destacadas, data e categoria estão disponíveis no Astro. Manifesto e origem de cada cópia ficam na pasta irmã local-news-sample e em metadados locais. A amostra é estática, sem sincronização automática.

Publicação automática permanece para uma etapa futura. A paginação de categorias foi implementada em 03/12/2026.

Validação informada pelo agente principal em 02/12/2026: build normal com API local passou (capa e três notícias); navegação real capa → notícia de teste → capa confirmada via CUA, sem erros no console. Este registro não é uma verificação independente do documentador.

Em 02/12/2026, Hamilton pediu a implementação dos dois protótipos HTML anexados
(home e single post), usando o PNG oficial fornecido. Essa solicitação substitui
o visual genérico anterior no laboratório. Busca e filtros locais, menu móvel,
enquete e comentários de demonstração foram adicionados. O escopo continua
local; autenticação e publicação de comentários não foram integradas.

Atualização de 02/12/2026, após nova autorização de Hamilton: plugin próprio
Comunidade Estradas 0.1.0 com cadastro de enquetes, seleção manual dos destaques
da home, voto único por navegador, reações e comentários/respostas moderados.
Modo normal integrado ao WordPress local; build-demo continua sem rede.
Consultar README.md e ../wordpress-plugins/estradas-community/README.md para
os limites do proxy de desenvolvimento e da geração estática. Produção permanece
fora de escopo. Sem autenticação de leitores ou garantia de pessoa única.

Em 03/12/2026, Hamilton solicitou o modelo padrão para todas as categorias:
listagem semelhante ao feed da home à esquerda e sidebar à direita com enquete
Voz da Estrada, Escolha da redação e Em pauta na estrada, empilhadas nessa ordem.
Referência adicional: https://estradas.com.br/noticias/, conferida ao vivo.
Categorias, subcategorias e todas as notícias locais são obtidas da API. Arquivos
com paginação de dez em dez; matérias antigas também recebem rotas. A comunidade
conectada permanece compartilhada com a home. Escopo exclusivamente local.

Em 03/12/2026, Hamilton forneceu o protótipo HTML do guia de rodovias e pediu
reprodução de São Paulo como exemplo, com a barra completa dos 26 estados mais
DF. A prévia mantém dados do anexo, busca/filtros/abas e relatos demonstrativos
em memória. Outros estados simulam a seleção e avisam que o conteúdo continua
de SP. Não há novo cadastro, migração nem integração de relatos com WordPress.
A navegação Informações das Estradas abre esse guia local.

Em 03/12/2026, Hamilton pediu o resumo de colaboradores usando o HTML enviado e
mantendo o cabeçalho e o rodapé atuais. Depois pediu fotos no lugar das iniciais,
com screenshot dos seis nomes. Página local `/colaboradores/`, com fotos originais
do site copiadas sem edição para assets locais; nomes associados por título do
HTML público. Perfis, artigos e respostas do anexo são identificados como exemplos;
perguntas e marcações são simulações em memória, sem envio nem alteração no CMS.
Extensão de 03/12/2026 — Pedágios: reproduzir o HTML SIPE fornecido por Hamilton
em `/pedagios/`, mantendo a identidade e o layout compartilhado. Prévia B2B com
simulador de planilha por UF/eixos, alerta ilustrativo e formulário local.
Sem publicação, envio de proposta, contratação ou integração comercial nova.
Tarifas, métricas e condições são referências do anexo para avaliação visual.


Extensão de 03/12/2026 — Perfil de colaborador: novo HTML para Rodolfo Rizzotto,
com modelo comum a todos os seis profissionais e fotos reais já fornecidas.
Páginas locais, com biografia, trajetória, obras, destaque, arquivo de exemplos,
Q&A de teste e descoberta de outros perfis. Sem envio ou publicação no CMS.

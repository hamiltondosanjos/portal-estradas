// Conteúdo fictício: usado somente quando ESTRADAS_DEMO=true.
export const demoPosts = [
  {
    id: -1, slug: 'uma-nova-forma-de-ler-as-estradas',
    title: { rendered: 'Uma nova forma de acompanhar os caminhos do Brasil' },
    content: { rendered: '<p>Este é um texto de demonstração para explorar o novo portal. Ele não representa uma notícia publicada pelo Estradas.</p><p>Aqui será possível acompanhar notícias sobre rodovias, mobilidade e segurança no trânsito, com uma apresentação pensada para facilitar a leitura no computador e no celular.</p><h2>O conteúdo continua no WordPress</h2><p>Na versão conectada, a redação escreve no painel do WordPress local. O Astro consulta esse conteúdo pela API e monta a página que você está lendo.</p><blockquote>O mesmo conteúdo pode ganhar uma nova apresentação sem mudar a ferramenta usada pela redação.</blockquote><h2>Uma primeira etapa</h2><p>Este layout é provisório. Ele permite testar a navegação entre a capa e as notícias antes de definir a identidade visual final.</p>' },
  },
  {
    id: -2, slug: 'leitura-no-celular',
    title: { rendered: 'Da tela grande ao celular: espaço para uma boa leitura' },
    content: { rendered: '<p>Conteúdo fictício de demonstração. Esta página serve para testar como o texto se adapta a diferentes tamanhos de tela.</p><h2>Uma coluna para o texto</h2><p>O tamanho das letras, o espaçamento entre parágrafos e a largura da coluna ajudam o leitor a acompanhar uma notícia com conforto.</p><p>No celular, os elementos se organizam em uma coluna. No computador, a capa tem mais espaço para destacar as notícias.</p>' },
  },
  {
    id: -3, slug: 'da-redacao-para-o-portal',
    title: { rendered: 'Da redação para o portal: o caminho de uma notícia' },
    content: { rendered: '<p>Conteúdo fictício de demonstração, criado para testar o layout.</p><h2>Três partes trabalhando juntas</h2><ol><li>O WordPress armazena os textos cadastrados pela redação.</li><li>A API permite consultar esses textos.</li><li>O Astro organiza o conteúdo nas páginas do portal.</li></ol><p>Durante esta etapa, tudo permanece no ambiente de desenvolvimento local.</p>' },
  },
];

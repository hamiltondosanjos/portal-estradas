import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAllPosts, getCategories } from '../src/lib/wordpress.ts';
import { categoryPath, categoryUrl, createCategoryPages, postUrl } from '../src/lib/category-archive.ts';

const categories = [
  { id: 1, name: 'Notícias', slug: 'noticias', parent: 0, description: '' },
  { id: 2, name: 'Obras', slug: 'obras', parent: 1, description: '' },
  { id: 3, name: 'Sem notícias', slug: 'vazia', parent: 0, description: '' },
];
const posts = Array.from({ length: 23 }, (_, i) => ({ id: i, slug: `noticia-${i}`, categories: i % 2 ? [1, 2] : [1] }));

test('URLs de matérias, categorias e paginação espelham o padrão do estradas.com.br', () => {
  assert.equal(postUrl('obras-na-br-116'), '/obras-na-br-116/');
  assert.equal(categoryPath(categories[0], categories), 'noticias');
  assert.equal(categoryPath(categories[1], categories), 'noticias/obras');
  assert.equal(categoryUrl('noticias'), '/noticias/');
  assert.equal(categoryUrl('noticias', 2), '/noticias/page/2/');
  assert.equal(categoryUrl('sosestradas/artigos', 3), '/sosestradas/artigos/page/3/');
});

test('arquivo inclui subcategorias, evita duplicação e pagina todas as notícias', () => {
  const pages = createCategoryPages(categories, posts);
  const main = pages.filter(p => p.category.id === 1);
  assert.deepEqual(main.map(p => p.posts.length), [10, 10, 3]);
  assert.deepEqual(main.map(p => p.currentPage), [1, 2, 3]);
  assert.equal(main[2].total, 23);
  assert.equal(new Set(main.flatMap(p => p.posts.map(p => p.id))).size, 23);
  assert.equal(pages.find(p => p.category.id === 2).total, 11);
  assert.equal(pages.find(p => p.category.id === 3).posts.length, 0);
  assert.equal(pages.find(p => p.category.id === 3).pageCount, 1);
  assert.equal(createCategoryPages(categories, [{ id: 50, categories: [2] }]).find(p => p.category.id === 1).total, 1);
});

test('arquivo consulta todas as páginas locais e preserva categorias múltiplas', async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: new URL(url), options });
    const second = new URL(url).searchParams.get('page') === '2';
    const items = new URL(url).pathname.endsWith('/categories') ? [{ ...categories[0], name: 'Notícias &amp; Trânsito' }] : [
      { id: second ? 2 : 1, slug: second ? 'antiga' : 'recente', categories: [1, 2], title: { rendered: 'Obras &amp; Rodovias' }, content: { rendered: '' } },
    ];
    return Response.json(items, { headers: { 'X-WP-TotalPages': '2' } });
  };
  try {
    const all = await getAllPosts();
    assert.deepEqual(all.map(p => p.id), [1, 2]);
    assert.deepEqual(all[0].categories, [1, 2]);
    assert.equal(all[0].title.rendered, 'Obras & Rodovias');
    assert.equal((await getCategories())[0].name, 'Notícias & Trânsito');
    assert.ok(calls.every(c => c.url.origin === 'http://estradas-headless.local' && c.options.redirect === 'error'));
    assert.ok(calls.every(c => c.url.searchParams.get('per_page') === '100'));
  } finally { globalThis.fetch = original; }
});

test('falha numa página do arquivo não vira listagem incompleta silenciosa', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => new URL(url).searchParams.get('page') === '2'
    ? new Response('', { status: 503 })
    : Response.json([], { headers: { 'X-WP-TotalPages': '2' } });
  try { await assert.rejects(getAllPosts, /503/); } finally { globalThis.fetch = original; }
});

test('categorias e arquivo de demonstração não consultam a rede', async () => {
  const original = globalThis.fetch;
  process.env.ESTRADAS_DEMO = 'true';
  globalThis.fetch = () => { throw new Error('Sem rede'); };
  try {
    const cats = await getCategories(), all = await getAllPosts();
    assert.ok(cats.length && all.length);
    assert.equal(createCategoryPages(cats, all)[0].total, all.length);
  } finally { delete process.env.ESTRADAS_DEMO; globalThis.fetch = original; }
});

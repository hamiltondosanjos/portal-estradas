import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRecentPosts, getPostSeo, getPostContext } from '../src/lib/wordpress.ts';

test('a demonstração funciona sem consultar nenhuma API', async () => {
  process.env.ESTRADAS_DEMO = 'true';
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('A demonstração não deve acessar a rede'); };
  try {
    const posts = await getRecentPosts();
    assert.ok(posts.length >= 3);
    assert.ok(posts.every(post => post.slug && post.title.rendered && post.content.rendered));
    const seo = await getPostSeo(posts[0].id);
    assert.match(seo.title, /demonstração/i);
  } finally {
    delete process.env.ESTRADAS_DEMO;
    globalThis.fetch = originalFetch;
  }
});

test('contexto preserva várias rodovias, locais e fontes e esconde situação desativada', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ meta: {
    estradas_seo_roads: ['BR-116', 'BR-101', ' ', null],
    estradas_seo_locations: ['Registro (SP)', 'Cajati (SP)'],
    estradas_seo_sources: ['PRF', 'https://example.com/nota'],
    estradas_seo_traffic_enabled: false,
    estradas_seo_traffic_status: 'closed',
    estradas_seo_traffic_verified_at: '2026-12-02T14:30:00-03:00',
  } });
  try {
    assert.deepEqual(await getPostContext(1), {
      roads: ['BR-116', 'BR-101'], locations: ['Registro (SP)', 'Cajati (SP)'],
      sources: ['PRF', 'https://example.com/nota'], traffic: undefined,
    });
  } finally { globalThis.fetch = originalFetch; }
});

test('situação só é exibida com opção ativa, status conhecido e data válida', async () => {
  const originalFetch = globalThis.fetch;
  const meta = { estradas_seo_traffic_enabled: true, estradas_seo_traffic_status: 'partial', estradas_seo_traffic_verified_at: '2026-12-02T14:30:00-03:00' };
  globalThis.fetch = async () => Response.json({ meta });
  try {
    assert.deepEqual((await getPostContext(1)).traffic, { label: 'Parcialmente liberado', verifiedAt: '2026-12-02T14:30:00-03:00' });
    meta.estradas_seo_traffic_status = 'invalid';
    assert.equal((await getPostContext(1)).traffic, undefined);
    meta.estradas_seo_traffic_status = 'closed';
    meta.estradas_seo_traffic_verified_at = '2026-02-30T14:30:00-03:00';
    assert.equal((await getPostContext(1)).traffic, undefined);
  } finally { globalThis.fetch = originalFetch; }
});

test('contexto ausente e demonstração não criam informações de serviço fictícias', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({});
  try {
    assert.deepEqual(await getPostContext(1), { roads: [], locations: [], sources: [], traffic: undefined });
    process.env.ESTRADAS_DEMO = 'true';
    globalThis.fetch = () => { throw new Error('Sem rede em demo'); };
    assert.deepEqual(await getPostContext(1), { roads: [], locations: [], sources: [], traffic: undefined });
  } finally { delete process.env.ESTRADAS_DEMO; globalThis.fetch = originalFetch; }
});

test('o modo normal consulta apenas o WordPress local e recusa redirecionamentos', async () => {
  delete process.env.ESTRADAS_DEMO;
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json([]);
  };
  try {
    assert.deepEqual(await getRecentPosts(), []);
    assert.equal(new URL(calls[0].url).origin, 'http://estradas-headless.local');
    assert.equal(calls[0].options.redirect, 'error');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('títulos e metadados decodificam entidades sem transformar o texto em HTML', async () => {
  const originalFetch = globalThis.fetch;
  const post = { id: 1, slug: 'teste', title: { rendered: 'A &amp; B &#8211; Brasil' }, content: { rendered: '<p>Texto</p>' } };
  globalThis.fetch = async (url) => Response.json(url.includes('posts/1?')
    ? { yoast_head_json: { title: 'A &amp; B &#8211; Brasil', description: 'Trânsito &amp; mobilidade' } }
    : [post]);
  try {
    assert.equal((await getRecentPosts())[0].title.rendered, 'A & B – Brasil');
    assert.deepEqual(await getPostSeo(1), { title: 'A & B – Brasil', description: 'Trânsito & mobilidade' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a capa usa imagem local, data original e categoria; ignora imagem de produção', async () => {
  const originalFetch = globalThis.fetch;
  const base = { id: 2, slug: 'amostra', title: { rendered: 'Título' }, content: { rendered: '' }, date: '2026-12-02T09:32:45', excerpt: { rendered: '<p>Rodovias &amp; mobilidade</p>' } };
  globalThis.fetch = async () => Response.json([
    { ...base, _embedded: { 'wp:featuredmedia': [{ source_url: 'http://estradas-headless.local/wp-content/uploads/foto.webp', alt_text: 'Imagem', caption: { rendered: '<p>Foto: Redação</p>' }, media_details: { width: 1200, height: 675 } }], 'wp:term': [[{ taxonomy: 'category', name: 'Notícias' }]] } },
    { ...base, id: 3, _embedded: { 'wp:featuredmedia': [{ source_url: 'https://estradas.com.br/foto.webp' }] } },
  ]);
  try {
    const posts = await getRecentPosts();
    assert.equal(posts[0].image.url, 'http://estradas-headless.local/wp-content/uploads/foto.webp');
    assert.equal(posts[0].image.caption, 'Foto: Redação');
    assert.equal(posts[0].dateLabel, '02/12/2026');
    assert.equal(posts[0].category, 'Notícias');
    assert.equal(posts[0].summary, 'Rodovias & mobilidade');
    assert.equal(posts[1].image, undefined);
  } finally { globalThis.fetch = originalFetch; }
});

test('modo homologação lê estradas.com.br em GET somente leitura com limite de 50 posts e recusa origens fora da allowlist', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  process.env.ESTRADAS_STAGING = 'true';
  globalThis.fetch = async (url, options) => {
    calls.push({ url: new URL(url), options });
    return Response.json([
      {
        id: 99,
        slug: 'obra-br-116',
        title: { rendered: 'Obra na BR-116' },
        content: { rendered: '<p>Texto</p>' },
        yoast_head_json: { title: 'Obra na BR-116 | Estradas', description: 'Resumo SEO' },
        _embedded: {
          'wp:featuredmedia': [{ source_url: 'https://estradas.com.br/wp-content/uploads/foto.webp', alt_text: 'Foto' }],
          'wp:term': [[{ taxonomy: 'category', name: 'Artigos', slug: 'artigos', link: 'https://estradas.com.br/sosestradas/artigos/' }]],
        },
      },
    ], { headers: { 'X-WP-TotalPages': '200' } });
  };
  try {
    const { getAllPosts, getWordPressOrigin } = await import('../src/lib/wordpress.ts');
    const posts = await getAllPosts();
    assert.equal(posts.length, 1);
    assert.equal(posts[0].image?.url, 'https://estradas.com.br/wp-content/uploads/foto.webp');
    assert.equal(posts[0].categoryPath, 'sosestradas/artigos');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url.origin, 'https://estradas.com.br');
    assert.equal(calls[0].url.searchParams.get('per_page'), '50');
    assert.equal(calls[0].options.method, 'GET');
    assert.equal(calls[0].options.redirect, 'error');
    const seo = await getPostSeo(99, posts[0]);
    assert.equal(seo.title, 'Obra na BR-116 | Estradas');
    assert.equal(calls.length, 1); // não faz requisição extra quando yoast_head_json já veio no post
    assert.deepEqual(await getPostContext(99), { roads: [], locations: [], sources: [], traffic: undefined });
    process.env.ESTRADAS_WP_ORIGIN = 'https://evil.example.com';
    assert.throws(() => getWordPressOrigin(), /não permitida/i);
  } finally {
    delete process.env.ESTRADAS_STAGING;
    delete process.env.ESTRADAS_WP_ORIGIN;
    globalThis.fetch = originalFetch;
  }
});

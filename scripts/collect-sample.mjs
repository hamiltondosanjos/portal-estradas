import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Somente GET público. Não aceita credenciais nem destino de produção para escrita.
const source = 'https://estradas.com.br';
const output = resolve('..', 'local-news-sample');
await mkdir(resolve(output, 'media'), { recursive: true });
async function readPublic(url) {
  const target = new URL(url);
  if (target.origin !== source) throw new Error('Origem não permitida');
  const response = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error(`Leitura pública: HTTP ${response.status}`);
  return response;
}
const posts = await (await readPublic(`${source}/wp-json/wp/v2/posts?per_page=5&_embed=wp:featuredmedia,wp:term`)).json();
if (!Array.isArray(posts) || posts.length > 5) throw new Error('Amostra inválida');
const media = new Map();
for (const post of posts) {
  const featured = post._embedded?.['wp:featuredmedia']?.[0];
  const urls = [featured?.source_url, ...Array.from(post.content.rendered.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi), match => match[1])].filter(Boolean);
  for (const url of urls) {
    const parsed = new URL(url, source);
    if (parsed.origin !== source || !parsed.pathname.startsWith('/wp-content/uploads/')) continue;
    if (media.has(parsed.href)) continue;
    if (media.size >= 15) throw new Error('Amostra excedeu 15 imagens');
    const response = await readPublic(parsed.href);
    const type = response.headers.get('content-type')?.split(';')[0];
    const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type];
    if (!extension) throw new Error('Tipo de imagem não permitido');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > 8 * 1024 * 1024) throw new Error('Imagem excede 8 MB');
    const file = `media/${media.size + 1}.${extension}`;
    await writeFile(resolve(output, file), bytes);
    media.set(parsed.href, { source: parsed.href, file, bytes: bytes.length });
  }
}
const manifest = {
  source, collectedAt: new Date().toISOString(),
  posts: posts.map(post => ({
    sourceId: post.id, sourceUrl: post.link, slug: post.slug,
    date: post.date, dateGmt: post.date_gmt, modified: post.modified,
    title: post.title.rendered, content: post.content.rendered, excerpt: post.excerpt.rendered,
    categories: (post._embedded?.['wp:term']?.flat() ?? []).filter(term => term.taxonomy === 'category').map(term => ({ name: term.name, slug: term.slug })),
    featured: post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
    imageAlt: post._embedded?.['wp:featuredmedia']?.[0]?.alt_text ?? '',
    imageCaption: post._embedded?.['wp:featuredmedia']?.[0]?.caption?.rendered ?? '',
  })), media: [...media.values()],
};
await writeFile(resolve(output, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ output, posts: manifest.posts.length, images: media.size, bytes: manifest.media.reduce((sum, item) => sum + item.bytes, 0) }));

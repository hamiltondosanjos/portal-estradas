import { demoPosts } from './demo-posts.ts';
import { decodeHTML } from 'entities';

export function isDemoMode(): boolean {
	return process.env.ESTRADAS_DEMO === 'true';
}

export interface WordPressPost {
	id: number;
	slug: string;
	title: { rendered: string };
	content: { rendered: string };
	date?: string;
	excerpt?: { rendered: string };
	dateLabel?: string;
	summary?: string;
	category?: string;
	categorySlug?: string;
	categories?: number[];
	image?: { url: string; alt: string; caption: string; width?: number; height?: number };
	_embedded?: {
		'wp:featuredmedia'?: Array<{ source_url?: string; alt_text?: string; caption?: { rendered: string }; media_details?: { width?: number; height?: number } }>;
		'wp:term'?: Array<Array<{ taxonomy: string; name: string; slug?: string }>>;
	};
}

interface SeoMetadata {
	title?: string;
	description?: string;
}

export async function getRecentPosts(): Promise<WordPressPost[]> {
	if (isDemoMode()) return demoPosts;
	const posts = await fetchWordPress<WordPressPost[]>('posts?per_page=5&_embed=wp:featuredmedia,wp:term&_fields=id,slug,title,content,date,excerpt,_links,_embedded');
	return posts.map(normalizePost);
}

function normalizePost(post: WordPressPost): WordPressPost {
		const media = post._embedded?.['wp:featuredmedia']?.[0];
		const imageUrl = media?.source_url ? new URL(media.source_url) : undefined;
		const category = post._embedded?.['wp:term']?.flat().find(term => term.taxonomy === 'category');
		return {
			...post,
			title: { rendered: decodeHTML(post.title.rendered) },
			summary: plainText(post.excerpt?.rendered ?? ''),
			dateLabel: post.date?.slice(0, 10).split('-').reverse().join('/'),
			category: category ? decodeHTML(category.name) : undefined,
			categorySlug: category?.slug,
			image: imageUrl?.origin === 'http://estradas-headless.local' ? {
				url: imageUrl.href, alt: media?.alt_text ?? '', caption: plainText(media?.caption?.rendered ?? ''),
				width: media?.media_details?.width, height: media?.media_details?.height,
			} : undefined,
		};
}

export interface WordPressCategory {
	id: number; name: string; slug: string; description: string; parent: number;
}

export async function getCategories(): Promise<WordPressCategory[]> {
	if (isDemoMode()) return [{ id: 1, name: 'Notícias', slug: 'noticias', description: '', parent: 0 }];
	const categories = await fetchCollection<WordPressCategory>('categories?per_page=100&hide_empty=false&_fields=id,name,slug,description,parent');
	return categories.map(category => ({ ...category, name: decodeHTML(category.name), description: plainText(category.description ?? '') }));
}

export async function getAllPosts(): Promise<WordPressPost[]> {
	if (isDemoMode()) return demoPosts.map(post => ({ ...post, categories: [1], category: 'Notícias', categorySlug: 'noticias' }));
	const posts = await fetchCollection<WordPressPost>('posts?per_page=100&orderby=date&order=desc&_embed=wp:featuredmedia,wp:term&_fields=id,slug,title,content,date,excerpt,categories,_links,_embedded');
	return posts.map(normalizePost);
}

async function fetchCollection<T>(path: string): Promise<T[]> {
	const items: T[] = [];
	let totalPages = 1;
	for (let page = 1; page <= totalPages; page++) {
		const response = await requestWordPress(`${path}&page=${page}`);
		const count = Number(response.headers.get('X-WP-TotalPages') ?? 1);
		if (!Number.isSafeInteger(count) || count < 0) throw new Error('Paginação inválida na API local.');
		totalPages = count;
		items.push(...await response.json());
	}
	return items;
}

function plainText(html: string): string {
	return decodeHTML(html.replace(/<[^>]*>/g, '')).trim();
}

export async function getPostSeo(id: number): Promise<SeoMetadata> {
	if (isDemoMode()) return { title: `${demoPosts.find(post => post.id === id)?.title.rendered ?? 'Notícia'} | Estradas — demonstração` };
	const post = await fetchWordPress<{
		meta?: { estradas_seo_title?: string; estradas_seo_description?: string };
		yoast_head_json?: SeoMetadata | null;
	}>(
		`posts/${id}?_fields=meta.estradas_seo_title,meta.estradas_seo_description,yoast_head_json`,
	);
	const title = post.meta?.estradas_seo_title?.trim() || post.yoast_head_json?.title;
	const description = post.meta?.estradas_seo_description?.trim() || post.yoast_head_json?.description;
	return {
		title: title ? decodeHTML(title) : undefined,
		description: description ? decodeHTML(description) : undefined,
	};
}

async function fetchWordPress<T>(path: string): Promise<T> {
	return (await requestWordPress(path)).json();
}

async function requestWordPress(path: string): Promise<Response> {
	const url = `http://estradas-headless.local/wp-json/wp/v2/${path}`;
	const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: 'error' });
	if (!response.ok) {
		throw new Error(`A API do WordPress local respondeu com HTTP ${response.status}.`);
	}
	return response;
}

export interface ArticleContext {
	roads: string[];
	locations: string[];
	sources: string[];
	traffic?: { label: string; verifiedAt: string };
}

export async function getPostContext(id: number): Promise<ArticleContext> {
	const empty = { roads: [], locations: [], sources: [], traffic: undefined };
	if (isDemoMode()) return empty;
	const keys = ['roads', 'locations', 'sources', 'traffic_enabled', 'traffic_status', 'traffic_verified_at'];
	const post = await fetchWordPress<{ meta?: Record<string, unknown> }>(
		`posts/${id}?_fields=${keys.map(key => `meta.estradas_seo_${key}`).join(',')}`,
	);
	const meta = post.meta ?? {};
	const list = (key: string): string[] => {
		const value = meta[`estradas_seo_${key}`];
		return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').map(item => item.trim()).filter(Boolean) : [];
	};
	const labels: Record<string, string> = { closed: 'Interditado', partial: 'Parcialmente liberado', open: 'Liberado' };
	const status = meta.estradas_seo_traffic_status;
	const verifiedAt = meta.estradas_seo_traffic_verified_at;
	// Recusa datas ausentes ou impossíveis; nunca transforma edição em confirmação.
	const dateParts = typeof verifiedAt === 'string' && /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.exec(verifiedAt);
	const validDay = dateParts && !Number.isNaN(Date.parse(verifiedAt as string)) &&
		new Date(`${dateParts[1]}T00:00:00Z`).toISOString().slice(0, 10) === dateParts[1];
	return {
		roads: list('roads'), locations: list('locations'), sources: list('sources'),
		traffic: meta.estradas_seo_traffic_enabled === true && typeof status === 'string' && Object.hasOwn(labels, status) && validDay
			? { label: labels[status], verifiedAt: verifiedAt as string } : undefined,
	};
}

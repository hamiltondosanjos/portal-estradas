import { demoPosts } from './demo-posts.ts';
import { decodeHTML } from 'entities';
import type { PollReference } from './poll-contract.ts';

const LOCAL_ORIGIN = 'http://estradas-headless.local';
const STAGING_ORIGIN = 'https://estradas.com.br';
const ALLOWED_ORIGINS = new Set([LOCAL_ORIGIN, STAGING_ORIGIN]);

export function isDemoMode(): boolean {
	return process.env.ESTRADAS_DEMO === 'true';
}

export function isStagingMode(): boolean {
	return process.env.ESTRADAS_STAGING === 'true';
}

export function getWordPressOrigin(): string {
	const raw = process.env.ESTRADAS_WP_ORIGIN?.trim();
	const origin = raw ? new URL(raw).origin : isStagingMode() ? STAGING_ORIGIN : LOCAL_ORIGIN;
	if (!ALLOWED_ORIGINS.has(origin)) {
		throw new Error(`Origem WordPress não permitida: ${origin}`);
	}
	return origin;
}

export function getMaxPosts(): number | undefined {
	const raw = process.env.ESTRADAS_MAX_POSTS?.trim();
	if (raw) {
		const parsed = Number(raw);
		if (Number.isSafeInteger(parsed) && parsed > 0) return parsed;
	}
	return isStagingMode() ? 50 : undefined;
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
	categoryPath?: string;
	categories?: number[];
	yoast_head_json?: SeoMetadata | null;
	estradas_enquete?: PollReference | null;
	estradas_enquetes?: PollReference[];
	image?: { url: string; alt: string; caption: string; width?: number; height?: number };
	_embedded?: {
		'wp:featuredmedia'?: Array<{ source_url?: string; alt_text?: string; caption?: { rendered: string }; media_details?: { width?: number; height?: number } }>;
		'wp:term'?: Array<Array<{ taxonomy: string; name: string; slug?: string; link?: string }>>;
	};
}

interface SeoMetadata {
	title?: string;
	description?: string;
}

export async function getRecentPosts(): Promise<WordPressPost[]> {
	if (isDemoMode()) return demoPosts;
	const perPage = isStagingMode() ? 10 : 5;
	const posts = await fetchWordPress<WordPressPost[]>(`posts?per_page=${perPage}&_embed=wp:featuredmedia,wp:term&_fields=id,slug,title,content,date,excerpt,_links,_embedded`);
	return posts.map(normalizePost);
}

function extractCategoryPath(link: string | undefined, origin: string): string | undefined {
	if (!link) return undefined;
	try {
		const url = new URL(link);
		if (url.origin !== origin) return undefined;
		const clean = url.pathname.replace(/^\/+|\/+$/g, '').replace(/^(category|categoria)\//, '');
		return clean || undefined;
	} catch {
		return undefined;
	}
}

function normalizePost(post: WordPressPost): WordPressPost {
	const origin = getWordPressOrigin();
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
		categoryPath: extractCategoryPath(category?.link, origin) ?? category?.slug,
		image: imageUrl?.origin === origin ? {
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
	const categories = isStagingMode()
		? await fetchWordPress<WordPressCategory[]>('categories?per_page=100&orderby=count&order=desc&hide_empty=false&_fields=id,name,slug,description,parent')
		: await fetchCollection<WordPressCategory>('categories?per_page=100&hide_empty=false&_fields=id,name,slug,description,parent');
	return categories.map(category => ({ ...category, name: decodeHTML(category.name), description: plainText(category.description ?? '') }));
}

export async function getAllPosts(): Promise<WordPressPost[]> {
	if (isDemoMode()) return demoPosts.map(post => ({ ...post, categories: [1], category: 'Notícias', categorySlug: 'noticias', categoryPath: 'noticias' }));
	const maxPosts = getMaxPosts();
	const extraFields = isStagingMode() ? ',yoast_head_json' : ',estradas_enquete,estradas_enquetes';
	if (maxPosts) {
		const perPage = Math.min(100, maxPosts);
		const maxPages = Math.ceil(maxPosts / perPage);
		const posts = await fetchCollection<WordPressPost>(
			`posts?per_page=${perPage}&orderby=date&order=desc&_embed=wp:featuredmedia,wp:term&_fields=id,slug,title,content,date,excerpt,categories,_links,_embedded${extraFields}`,
			maxPosts,
			maxPages,
		);
		return posts.slice(0, maxPosts).map(normalizePost);
	}
	const posts = await fetchCollection<WordPressPost>(`posts?per_page=100&orderby=date&order=desc&_embed=wp:featuredmedia,wp:term&_fields=id,slug,title,content,date,excerpt,categories,_links,_embedded${extraFields}`);
	return posts.map(normalizePost);
}

async function fetchCollection<T>(path: string, maxItems?: number, maxPages?: number): Promise<T[]> {
	const items: T[] = [];
	let totalPages = 1;
	for (let page = 1; page <= totalPages; page++) {
		const response = await requestWordPress(`${path}&page=${page}`);
		const count = Number(response.headers.get('X-WP-TotalPages') ?? 1);
		if (!Number.isSafeInteger(count) || count < 0) throw new Error('Paginação inválida na API do WordPress.');
		totalPages = maxPages ? Math.min(count, maxPages) : count;
		items.push(...await response.json());
		if (maxItems && items.length >= maxItems) break;
	}
	return items;
}

function plainText(html: string): string {
	return decodeHTML(html.replace(/<[^>]*>/g, '')).trim();
}

export async function getPostSeo(id: number, preloaded?: Pick<WordPressPost, 'yoast_head_json'>): Promise<SeoMetadata> {
	if (isDemoMode()) return { title: `${demoPosts.find(post => post.id === id)?.title.rendered ?? 'Notícia'} | Estradas — demonstração` };
	if (isStagingMode() && preloaded?.yoast_head_json) {
		const { title, description } = preloaded.yoast_head_json;
		return {
			title: title ? decodeHTML(title) : undefined,
			description: description ? decodeHTML(description) : undefined,
		};
	}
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
	const url = `${getWordPressOrigin()}/wp-json/wp/v2/${path}`;
	const response = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(15000), redirect: 'error' });
	if (!response.ok) {
		throw new Error(`A API do WordPress respondeu com HTTP ${response.status}.`);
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
	if (isDemoMode() || isStagingMode()) return empty;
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

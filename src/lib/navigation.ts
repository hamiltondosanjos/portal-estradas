import type { WordPressCategory } from './wordpress.ts';
import { categoryPath, categoryUrl } from './category-archive.ts';
import { GUIDE_INDEX_PATH } from './highway-guide.ts';
import { CAMPAIGNS_PATH, LEGACY_CAMPAIGNS_PATH, campaigns } from './campaigns-data.ts';

export interface NavSubItem {
	label: string;
	href: string;
	active: boolean;
}

export interface NavItem {
	label: string;
	href: string;
	active: boolean;
	children?: NavSubItem[];
}

export interface PlannedCategory {
	name: string;
	slug: string;
}

interface NavDefinition {
	label: string;
	href?: string;
	categorySlug?: string;
	categoryNames?: string[];
	matchPaths?: string[];
	children?: NavDefinition[];
}

const victimsCampaign = campaigns.find(campaign => campaign.id === 'c1')!;
const victimsPaths = [victimsCampaign.path, victimsCampaign.kitPath, '/material-da-campanha/',
	`${LEGACY_CAMPAIGNS_PATH}dia-mundial-em-memoria-das-vitimas/`];

const SOS_ESTRADAS_CHILDREN: NavDefinition[] = [
	{
		label: 'Quem Somos',
		href: '/sos-estradas/quem-somos/',
		matchPaths: ['/sos-estradas/quem-somos/', '/quem-somos/'],
	},
	{ label: 'Artigos', categorySlug: 'artigos' },
	{
		label: 'Campanhas',
		href: CAMPAIGNS_PATH,
		matchPaths: [CAMPAIGNS_PATH, LEGACY_CAMPAIGNS_PATH, ...campaigns.flatMap(campaign => [campaign.path, campaign.kitPath])],
	},
	{
		label: 'Colaboradores',
		href: '/colaboradores/',
		matchPaths: ['/colaboradores/'],
	},
	{ label: 'Destaques', categorySlug: 'destaque', categoryNames: ['Destaques', 'Destaque'] },
	{ label: 'Entrevistas', categorySlug: 'entrevistas' },
	{
		label: 'Estatísticas e estudos internacionais',
		href: '/sos-estradas/estudos-e-pesquisas/#internacionais',
	},
	{
		label: 'Estatísticas e estudos brasileiros',
		href: '/sos-estradas/estudos-e-pesquisas/#estudos-nacionais',
	},
	{ label: 'Estudos de terceiros', categorySlug: 'estudos-de-terceiros' },
	{
		label: 'Estudos',
		href: '/sos-estradas/estudos-e-pesquisas/',
		matchPaths: ['/sos-estradas/estudos-e-pesquisas/', '/estudos/'],
	},
	{ label: 'PodCasts', categorySlug: 'podcasts' },
	{ label: 'S.O.S Notícias', categorySlug: 's-o-s-noticias', categoryNames: ['S.O.S Notícias', 'SOS Notícias'] },
	{
		label: 'Dia Mundial das Vítimas de Trânsito',
		href: victimsCampaign.path,
		matchPaths: victimsPaths,
	},
];

const TOP_LEVEL_DEFINITIONS: NavDefinition[] = [
	{ label: 'Home', href: '/', matchPaths: ['/'] },
	{ label: 'Notícias', categorySlug: 'noticias', categoryNames: ['Notícias'] },
	{
		label: 'Informações das Estradas',
		href: GUIDE_INDEX_PATH,
		matchPaths: [GUIDE_INDEX_PATH],
	},
	{ label: 'Pedágios', href: '/pedagios/', matchPaths: ['/pedagios/'] },
	{
		label: 'SOS Estradas',
		href: '/sos-estradas/',
		children: SOS_ESTRADAS_CHILDREN,
	},
	{ label: 'Fale Conosco', href: '/fale-conosco/', matchPaths: ['/fale-conosco/'] },
];

function normalizeText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLocaleLowerCase('pt-BR')
		.trim();
}

function normalizePath(pathname: string): string {
	const clean = pathname.split(/[?#]/)[0] || '/';
	return clean.endsWith('/') ? clean : `${clean}/`;
}

function findMatchingCategory(def: NavDefinition, categories: WordPressCategory[]): WordPressCategory | undefined {
	if (!def.categorySlug) return undefined;
	const bySlug = categories.find(cat => cat.slug === def.categorySlug);
	if (bySlug) return bySlug;
	const candidateNames = [def.label, ...(def.categoryNames ?? [])].map(normalizeText);
	return categories.find(cat => candidateNames.includes(normalizeText(cat.name)));
}

/**
 * Lista todas as categorias referenciadas pelo menu principal e submenu.
 */
export function getMenuCategories(): PlannedCategory[] {
	const result: PlannedCategory[] = [];
	const visit = (defs: NavDefinition[]) => {
		for (const def of defs) {
			if (def.categorySlug) {
				result.push({ name: def.label, slug: def.categorySlug });
			}
			if (def.children) visit(def.children);
		}
	};
	visit(TOP_LEVEL_DEFINITIONS);
	return result;
}

/**
 * Garante que todas as categorias ligadas ao menu tenham página de arquivo gerada,
 * reaproveitando as categorias reais do WordPress quando já existirem.
 */
export function mergeMenuCategories(categories: WordPressCategory[]): WordPressCategory[] {
	const merged = [...categories];
	let syntheticId = -1;
	for (const planned of getMenuCategories()) {
		const exists = merged.some(
			cat => cat.slug === planned.slug || normalizeText(cat.name) === normalizeText(planned.name),
		);
		if (!exists) {
			merged.push({
				id: syntheticId--,
				name: planned.name,
				slug: planned.slug,
				description: '',
				parent: 0,
			});
		}
	}
	return merged;
}

export interface NavigationContext {
	pathname?: string;
	activeCategory?: string;
	article?: boolean;
	guide?: boolean;
	tolls?: boolean;
}

function isDefinitionActive(
	def: NavDefinition,
	resolvedCategorySlug: string | undefined,
	ctx: NavigationContext,
	normalizedPath: string,
): boolean {
	if (def.href === '/') {
		return normalizedPath === '/' && !ctx.activeCategory && !ctx.article && !ctx.guide && !ctx.tolls;
	}
	if (def.label === 'Notícias' && ctx.article) {
		return true;
	}
	if (def.label === 'Informações das Estradas' && ctx.guide) {
		return true;
	}
	if (def.label === 'Pedágios' && ctx.tolls) {
		return true;
	}
	if (resolvedCategorySlug && ctx.activeCategory === resolvedCategorySlug) {
		return true;
	}
	if (def.matchPaths?.length) {
		for (const candidate of def.matchPaths) {
			const normCandidate = normalizePath(candidate);
			if (normCandidate === '/') {
				if (normalizedPath === '/') return true;
			} else if (
				def.label === 'Campanhas' &&
				victimsPaths.includes(normalizedPath)
			) {
				// A campanha especial do Dia Mundial tem item próprio no submenu.
				continue;
			} else if (normalizedPath === normCandidate || normalizedPath.startsWith(normCandidate)) {
				return true;
			}
		}
	}
	return false;
}

export function buildNavigation(categories: WordPressCategory[], ctx: NavigationContext = {}): NavItem[] {
	const normalizedPath = normalizePath(ctx.pathname ?? '/');
	return TOP_LEVEL_DEFINITIONS.map(def => {
		if (def.children) {
			const children: NavSubItem[] = def.children.map(child => {
				const matched = findMatchingCategory(child, categories);
				const slug = matched?.slug ?? child.categorySlug;
				const path = matched ? categoryPath(matched, categories) : slug;
				const href = child.href ?? categoryUrl(path!);
				const active = isDefinitionActive(child, slug, ctx, normalizedPath);
				return { label: child.label, href, active };
			});
			const sosActive =
				children.some(child => child.active) ||
				ctx.activeCategory === 'sos-estradas' ||
				ctx.activeCategory === 'sosestradas' ||
				normalizedPath.startsWith('/sos-estradas/') ||
				normalizedPath.startsWith('/colaboradores/');
			return {
				label: def.label,
				href: def.href ?? '/sos-estradas/',
				active: sosActive,
				children,
			};
		}

		const matched = findMatchingCategory(def, categories);
		const slug = matched?.slug ?? def.categorySlug;
		const path = matched ? categoryPath(matched, categories) : slug;
		const href = def.href ?? categoryUrl(path!);
		const active = isDefinitionActive(def, slug, ctx, normalizedPath);
		return { label: def.label, href, active };
	});
}

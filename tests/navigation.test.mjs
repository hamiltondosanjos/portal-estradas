import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNavigation, getMenuCategories, mergeMenuCategories } from '../src/lib/navigation.ts';

const wpCategories = [
	{ id: 5, name: 'Destaques', slug: 'destaque', description: '', parent: 0 },
	{ id: 4, name: 'Notícias', slug: 'noticias', description: '', parent: 0 },
	{ id: 6, name: 'SOS Estradas', slug: 'sosestradas', description: '', parent: 0 },
	{ id: 1, name: 'Uncategorized', slug: 'uncategorized', description: '', parent: 0 },
];

test('menu principal traz os 6 itens na ordem definida e conecta páginas existentes e categorias', () => {
	const nav = buildNavigation(wpCategories, { pathname: '/' });
	assert.deepEqual(
		nav.map(item => item.label),
		['Home', 'Notícias', 'Informações das Estradas', 'Pedágios', 'SOS Estradas', 'Fale Conosco'],
	);
	assert.equal(nav[0].href, '/');
	assert.equal(nav[0].active, true);
	assert.equal(nav[1].href, '/noticias/');
	assert.equal(nav[2].href, '/informacoes-das-estradas/');
	assert.equal(nav[3].href, '/pedagios/');
	assert.equal(nav[4].href, '/sos-estradas/');
	assert.equal(nav[5].href, '/fale-conosco/');
});

test('submenu SOS Estradas lista os 13 itens na ordem do protótipo com links corretos', () => {
	const nav = buildNavigation(wpCategories, { pathname: '/' });
	const sos = nav.find(item => item.label === 'SOS Estradas');
	assert.ok(sos?.children);
	assert.deepEqual(
		sos.children.map(item => [item.label, item.href]),
		[
			['Quem Somos', '/sos-estradas/quem-somos/'],
			['Artigos', '/artigos/'],
			['Campanhas', '/sos-estradas/campanhas-educativas/'],
			['Colaboradores', '/colaboradores/'],
			['Destaques', '/destaque/'],
			['Entrevistas', '/entrevistas/'],
			['Estatísticas e estudos internacionais', '/sos-estradas/estudos-e-pesquisas/#internacionais'],
			['Estatísticas e estudos brasileiros', '/sos-estradas/estudos-e-pesquisas/#estudos-nacionais'],
			['Estudos de terceiros', '/estudos-de-terceiros/'],
			['Estudos', '/sos-estradas/estudos-e-pesquisas/'],
			['PodCasts', '/podcasts/'],
			['S.O.S Notícias', '/s-o-s-noticias/'],
			['Dia Mundial das Vítimas de Trânsito', '/sos-estradas/campanhas-educativas/dia-mundial-em-memoria-das-vitimas/'],
		],
	);
});

test('submenu respeita hierarquia de subcategorias como no estradas.com.br', () => {
	const hierarchical = [
		...wpCategories,
		{ id: 2, name: 'Artigos', slug: 'artigos', description: '', parent: 6 },
		{ id: 8104, name: 'S.O.S Notícias', slug: 's-o-s-noticias', description: '', parent: 6 },
	];
	const nav = buildNavigation(hierarchical, { pathname: '/' });
	const sos = nav.find(item => item.label === 'SOS Estradas');
	assert.equal(sos?.children?.find(c => c.label === 'Artigos')?.href, '/sosestradas/artigos/');
	assert.equal(sos?.children?.find(c => c.label === 'S.O.S Notícias')?.href, '/sosestradas/s-o-s-noticias/');
});

test('estado ativo marca corretamente páginas internas, subpáginas e categorias do submenu', () => {
	const onCollab = buildNavigation(wpCategories, { pathname: '/colaboradores/rodolfo-rizzotto/' });
	const sosCollab = onCollab.find(item => item.label === 'SOS Estradas');
	assert.equal(sosCollab?.active, true);
	assert.equal(sosCollab?.children?.find(c => c.label === 'Colaboradores')?.active, true);

	const onVictims = buildNavigation(wpCategories, {
		pathname: '/sos-estradas/campanhas-educativas/dia-mundial-em-memoria-das-vitimas/',
		activeCategory: 'sos-estradas',
	});
	const sosVictims = onVictims.find(item => item.label === 'SOS Estradas');
	assert.equal(sosVictims?.active, true);
	assert.equal(sosVictims?.children?.find(c => c.label === 'Dia Mundial das Vítimas de Trânsito')?.active, true);
	assert.equal(sosVictims?.children?.find(c => c.label === 'Campanhas')?.active, false);

	const onAbout = buildNavigation(wpCategories, {
		pathname: '/sos-estradas/quem-somos/',
		activeCategory: 'sos-estradas',
	});
	const sosAbout = onAbout.find(item => item.label === 'SOS Estradas');
	assert.equal(sosAbout?.active, true);
	assert.equal(sosAbout?.children?.find(c => c.label === 'Quem Somos')?.active, true);

	const onCategory = buildNavigation(wpCategories, {
		pathname: '/artigos/',
		activeCategory: 'artigos',
	});
	const sosCat = onCategory.find(item => item.label === 'SOS Estradas');
	assert.equal(sosCat?.active, true);
	assert.equal(sosCat?.children?.find(c => c.label === 'Artigos')?.active, true);

	const onArticle = buildNavigation(wpCategories, {
		pathname: '/qualquer-materia/',
		article: true,
	});
	assert.equal(onArticle.find(item => item.label === 'Notícias')?.active, true);
	assert.equal(onArticle.find(item => item.label === 'Home')?.active, false);

	const onContact = buildNavigation(wpCategories, {
		pathname: '/fale-conosco/',
	});
	assert.equal(onContact.find(item => item.label === 'Fale Conosco')?.active, true);
	assert.equal(onContact.find(item => item.label === 'Home')?.active, false);
});

test('mergeMenuCategories preserva categorias do WordPress e adiciona somente as faltantes', () => {
	const merged = mergeMenuCategories(wpCategories);
	const slugs = merged.map(c => c.slug);
	assert.equal(slugs.filter(s => s === 'noticias').length, 1);
	assert.equal(slugs.filter(s => s === 'destaque').length, 1);
	for (const planned of getMenuCategories()) {
		assert.ok(slugs.includes(planned.slug), `Faltou categoria ${planned.slug}`);
	}
});

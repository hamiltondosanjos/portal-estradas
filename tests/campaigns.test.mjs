import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeHTML } from 'entities';
import { campaigns, campaignCategories } from '../src/lib/campaigns-data.ts';
import { campaignDocuments } from '../src/lib/campaigns-publications.ts';
import { filterCampaigns, matchesCampaign, resultsLabel } from '../src/lib/campaigns.ts';

test('vitrine mantém as 15 campanhas publicadas, um destaque e imagens locais', () => {
  assert.equal(campaigns.length, 15);
  assert.equal(new Set(campaigns.map(c => c.id)).size, 15);
  assert.deepEqual(campaigns.filter(c => c.featured).map(c => c.id), ['c2']);
  for (const c of campaigns) {
    assert.ok(campaignCategories.includes(c.category), c.id);
    const publication = campaignDocuments[c.id];
    assert.equal(publication.source, `https://estradas.com.br${c.path}`);
    assert.match(publication.cover.src, /^\/images\/campanhas\/[a-f\d]+\.webp$/);
    assert.match(publication.thumbnail.src, /^\/images\/campanhas\/[a-f\d]+\.webp$/);
  }
  const total = campaignCategories.reduce((sum, cat) => sum + filterCampaigns('', cat).length, 0);
  assert.equal(total, 15);
});

test('as campanhas têm 30 caminhos únicos, conteúdo filtrado e materiais reais', () => {
  const routes = campaigns.flatMap(item => [item.path, item.kitPath]);
  assert.equal(new Set(routes).size, 30);
  for (const campaign of campaigns) {
    const publication = campaignDocuments[campaign.id];
    assert.equal(publication.kit.source, `https://estradas.com.br${campaign.kitPath}`);
    assert.ok(publication.html.length > 200);
    assert.ok(publication.kit.files > 0);
    const html = [publication.html, publication.kit.html, ...publication.kit.sections.map(section => section.html)].join('');
    assert.doesNotMatch(html, /<(?:script|iframe|object|embed|audio|video|style|form|svg)\b|\s(?:on\w+|style)\s*=|href="(?:javascript|data|vbscript):/i);
    for (const [, url] of html.matchAll(/<img\b[^>]* src="([^"]+)"/g)) {
      assert.match(url, /^\/images\/campanhas\/[a-f\d]+\.webp$/);
    }
  }
});

test('a central mantém a correspondência entre as peças, os arquivos da fonte e suas versões', () => {
  const originals = new Set();
  for (const campaign of campaigns) {
    const { kit } = campaignDocuments[campaign.id];
    const urls = new Set(kit.sections.flatMap(section => [...section.html.matchAll(/href="(https:\/\/estradas\.com\.br\/wp-content\/uploads\/[^"]+)"/g)].map(([, href]) => decodeHTML(href))));
    const shown = new Set(kit.cards.flatMap(card => card.files.map(file => file.href)));
    assert.deepEqual(shown, urls, campaign.id);
    for (const card of kit.cards) {
      assert.ok(card.title && ['ready', 'brand'].includes(card.variant), campaign.id);
      for (const image of card.images) assert.match(image.src, /^\/images\/campanhas\/[a-f\d]+\.webp$/);
    }
    for (const href of shown) originals.add(href);
  }
  assert.equal(originals.size, 78);
  const mega = campaignDocuments.c2.kit.cards;
  assert.deepEqual(mega.map(card => card.variant), ['ready', 'brand', 'ready', 'brand']);
  assert.ok(mega.every(card => card.files.length === 1 && card.files[0].format === 'RAR'));
});

test('busca combina tema e termos, ignorando acentos e caixa', () => {
  assert.deepEqual(filterCampaigns('NEBLINA', 'Todas').map(c => c.id), ['c3']);
  assert.deepEqual(filterCampaigns('tacografo', 'Todas').map(c => c.id), ['c12']);
  assert.deepEqual(filterCampaigns('capacete', 'Comportamento'), []);
  assert.equal(filterCampaigns('  ', 'Pedestres & Motos').length, 3);
  assert.deepEqual(filterCampaigns('cinto onibus', 'Todas').map(c => c.id), ['c4', 'c6']);
  assert.deepEqual(filterCampaigns('cinto onibus', 'Transporte Profissional').map(c => c.id), ['c6']);
  assert.equal(matchesCampaign({ title: 'Ponto cego', category: 'X', summary: '' }, 'ponto cegó', 'Todas'), true);
  assert.equal(filterCampaigns('inexistente', 'Todas').length, 0);
});

test('rótulo de resultados', () => {
  assert.equal(resultsLabel(3, 15), 'Exibindo 3 de 15 campanhas');
  assert.equal(resultsLabel(0, 1), 'Exibindo 0 de 1 campanha');
});

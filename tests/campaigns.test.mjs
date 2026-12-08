import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaigns, campaignCategories, campaignArt } from '../src/lib/campaigns-data.ts';
import { filterCampaigns, matchesCampaign, resultsLabel } from '../src/lib/campaigns.ts';

test('vitrine mantém as 15 campanhas, um destaque e ilustração para cada uma', () => {
  assert.equal(campaigns.length, 15);
  assert.equal(new Set(campaigns.map(c => c.id)).size, 15);
  assert.deepEqual(campaigns.filter(c => c.featured).map(c => c.id), ['c2']);
  for (const c of campaigns) {
    assert.ok(campaignCategories.includes(c.category), c.id);
    assert.ok(c.art === 'mega' || campaignArt[c.art], c.id);
  }
  const total = campaignCategories.reduce((sum, cat) => sum + filterCampaigns('', cat).length, 0);
  assert.equal(total, 15);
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

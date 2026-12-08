import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nationalStudies,
  studyCategories,
  radarTableRows,
  radarChartSeries,
  worldContextStats,
  internationalReports,
  exampleStudyPollOptions,
} from '../src/lib/studies-data.ts';
import { filterStudies, chartBarPercent, studiesCountLabel } from '../src/lib/studies.ts';
import { pollTotalVotes } from '../src/lib/campaign-detail.ts';

test('dados da central unificada preservam 6 estudos nacionais, 3 relatórios internacionais, 5 linhas PRF e 4 opções de enquete', () => {
  assert.equal(nationalStudies.length, 6);
  assert.equal(new Set(nationalStudies.map(s => s.id)).size, 6);
  assert.equal(internationalReports.length, 3);
  assert.equal(worldContextStats.length, 3);
  assert.equal(radarTableRows.length, 5);
  assert.equal(radarChartSeries.mortos.items.length, 5);
  assert.equal(radarChartSeries.feridos.items.length, 5);
  assert.equal(exampleStudyPollOptions.length, 4);
  assert.equal(pollTotalVotes(exampleStudyPollOptions), 718);
  const categoryIds = studyCategories.map(c => c.id);
  for (const s of nationalStudies) {
    assert.ok(categoryIds.includes(s.category), s.id);
    assert.equal(s.bullets.length, 3, s.id);
  }
});

test('busca de estudos nacionais ignora acentos e combina com categoria', () => {
  assert.deepEqual(filterStudies('onibus', 'Todos').map(s => s.id), ['n5']);
  assert.deepEqual(filterStudies('caminhoes', 'Caminhoneiros').map(s => s.id), ['n6']);
  assert.equal(filterStudies('', 'Velocidade & Radares').length, 3);
  assert.equal(filterStudies('', 'Pedestres & Vítimas').length, 0);
  assert.equal(filterStudies('  ', 'Todos').length, 6);
});

test('porcentagem do gráfico e rótulo de contagem', () => {
  assert.equal(chartBarPercent(520, 'mortos'), 95);
  assert.equal(chartBarPercent(6998, 'feridos'), 95);
  assert.equal(chartBarPercent(0, 'mortos'), 0);
  assert.equal(studiesCountLabel(1), '1 estudo encontrado');
  assert.equal(studiesCountLabel(6), '6 estudos encontrados');
});

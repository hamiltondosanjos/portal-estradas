import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  transportComparisons,
  checklistItems,
  exampleDoubts,
  archiveGuides,
} from '../src/lib/ask-expert-data.ts';
import {
  getTransportComparison,
  safetyMeterState,
  filterArchiveGuides,
} from '../src/lib/ask-expert.ts';

test('dados do Pergunte a Quem Entende preservam 3 equipamentos, 6 itens de checklist, 3 dúvidas e 8 guias (6 + 2 extras)', () => {
  assert.equal(transportComparisons.length, 3);
  assert.equal(checklistItems.length, 6);
  assert.equal(exampleDoubts.length, 3);
  assert.equal(archiveGuides.length, 8);
  assert.equal(archiveGuides.filter(g => !g.extra).length, 6);
  assert.equal(archiveGuides.filter(g => g.extra).length, 2);
});

test('comparativo retorna os dados de pranchinha, pranchona e cegonha', () => {
  assert.match(getTransportComparison('pranchinha').ideal, /Automóveis/);
  assert.match(getTransportComparison('pranchona').capacity, /15 a 40/);
  assert.match(getTransportComparison('cegonha').capacity, /6 a 11/);
});

test('medidor de segurança calcula porcentagem e faixa correta de 0 a 6', () => {
  assert.equal(safetyMeterState(0, 6).tone, 'idle');
  assert.equal(safetyMeterState(0, 6).percent, 0);
  assert.equal(safetyMeterState(3, 6).tone, 'warn');
  assert.equal(safetyMeterState(3, 6).percent, 50);
  assert.equal(safetyMeterState(5, 6).tone, 'good');
  assert.equal(safetyMeterState(6, 6).tone, 'complete');
  assert.equal(safetyMeterState(6, 6).percent, 100);
});

test('filtro do acervo combina categoria e carregamento dos 2 itens extras', () => {
  assert.equal(filterArchiveGuides('Todas', false).length, 6);
  assert.equal(filterArchiveGuides('Todas', true).length, 8);
  assert.equal(filterArchiveGuides('Caminhoneiros', false).length, 1);
  assert.equal(filterArchiveGuides('Caminhoneiros', true).length, 2);
  assert.equal(filterArchiveGuides('Legislação', true).length, 2);
});

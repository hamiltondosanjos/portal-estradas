import { test } from 'node:test';
import assert from 'node:assert/strict';
import { states, guideGroups } from '../src/lib/highway-guide-data.ts';
import { matchesGuideEntry, resolveGuideState } from '../src/lib/highway-guide.ts';

test('seletor contém todas as 27 UFs, nomes completos e regiões', () => {
  assert.equal(states.length, 27);
  assert.equal(new Set(states.map(s => s.uf)).size, 27);
  assert.ok(states.every(s => s.name && s.region));
  assert.equal(states.find(s => s.uf === 'DF').name, 'Distrito Federal');
  assert.equal(resolveGuideState('RR').name, 'Roraima');
  assert.equal(resolveGuideState('XX').uf, 'SP');
  assert.equal(resolveGuideState(null).uf, 'SP');
});

test('guia mantém os 10/4/4 registros do protótipo e IDs únicos', () => {
  assert.deepEqual(guideGroups.map(g => g.entries.length), [10, 4, 4]);
  const entries = guideGroups.flatMap(g => g.entries);
  assert.equal(new Set(entries.map(e => e.id)).size, 18);
  assert.ok(entries.every(e => e.phone && e.name && e.summary && e.details));
});

test('busca encontra código com ou sem hífen, nome e palavras sem acento', () => {
  const entries = guideGroups[0].entries;
  const find = query => entries.filter(e => matchesGuideEntry(e, query, 'Todas')).map(e => e.id);
  assert.deepEqual(find('SP348'), ['autoban']);
  assert.deepEqual(find('sp-348'), ['autoban']);
  assert.deepEqual(find('bandeirantes campinas'), ['autoban']);
  assert.deepEqual(find('regis'), ['regis', 'rodoanel']);
  assert.deepEqual(find('rodovia inexistente'), []);
});

test('região e Free Flow combinam com busca e não afetam órgãos', () => {
  const entries = guideGroups[0].entries;
  assert.equal(entries.filter(e => matchesGuideEntry(e, '', 'Litoral')).length, 3);
  assert.equal(entries.filter(e => matchesGuideEntry(e, '', 'Free Flow')).length, 3);
  assert.deepEqual(entries.filter(e => matchesGuideEntry(e, 'BR116', 'Free Flow')).map(e => e.id), ['riosp']);
  assert.equal(matchesGuideEntry(guideGroups[1].entries[0], 'artesp', 'Todas'), true);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guideStates, guideCollectedOn } from '../src/lib/highway-guide-data.ts';
import { GUIDE_INDEX_PATH, matchesGuideText, redirectGuide } from '../src/lib/highway-guide.ts';

test('o guia mantém 27 UFs, os caminhos publicados e os redirecionamentos antigos', () => {
  assert.equal(guideStates.length, 27);
  assert.equal(new Set(guideStates.map(state => state.uf)).size, 27);
  const paths = [GUIDE_INDEX_PATH, ...guideStates.flatMap(state => [state.path, ...state.aliases])];
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.every(path => /^\/(?:[a-z0-9-]+\/)+$/.test(path)));

  const states = Object.fromEntries(guideStates.map(state => [state.uf, state]));
  assert.equal(states.AL.path, '/informacoes-das-estradas-brasileiras/info-alagoas/');
  assert.equal(states.SP.path, '/informacoes-das-rodovias-e-estradas-de-sao-paulo/');
  assert.equal(states.SC.path, '/informacoes-das-estradas-brasileiras/informacoes-das-estradas-de-santa-catarina/');
  assert.equal(states.PI.path, '/info-piaui/');
  assert.equal(states.DF.name, 'Distrito Federal');
  assert.ok(states.AM.aliases.includes('/info-estradas/info-amazonas/'));
  assert.ok(guideStates.every(state => state.source === 'https://estradas.com.br' + state.path));
});

test('cada UF tem conteúdo editorial próprio e marcação filtrada', () => {
  assert.match(guideCollectedOn, /^\d{4}-\d{2}-\d{2}$/);
  const area = new Set(['estaduais', 'federais', 'concessionarias']);
  const group = new Set(['orgaos', 'policia', 'concessionarias']);
  const unsafe = /<(?:script|iframe|object|embed|style|form|svg)\b|\s(?:on\w+|style)\s*=|href="(?:javascript|data|vbscript):/i;
  for (const state of guideStates) {
    assert.ok(state.description && state.cards.length >= 3, state.uf);
    for (const entry of state.cards) {
      assert.ok(entry.title && area.has(entry.area) && group.has(entry.group), state.uf);
      assert.doesNotMatch(entry.html, unsafe, state.uf);
      for (const [, url] of entry.html.matchAll(/<img\b[^>]* src="([^"]+)"/g)) {
        assert.match(url, /^\/images\/guia-rodovias\/[\w-]+\.webp$/);
      }
    }
  }
  const alagoas = guideStates.find(state => state.uf === 'AL').cards.map(entry => entry.html).join('');
  const saoPaulo = guideStates.find(state => state.uf === 'SP').cards.map(entry => entry.html).join('');
  assert.match(alagoas, /DER-AL/);
  assert.doesNotMatch(alagoas, /ARTESP/);
  assert.match(saoPaulo, /ARTESP/);
});

test('a busca encontra códigos, nomes e palavras sem acento no catálogo publicado', () => {
  assert.equal(matchesGuideText('Sistema Anhanguera-Bandeirantes, SP-348', 'sp348 bandeirantes'), true);
  assert.equal(matchesGuideText('Polícia Rodoviária Federal', 'policia federal'), true);
  assert.equal(matchesGuideText('DER-AL, Rodovias Estaduais', 'inexistente'), false);
});

test('os endereços alternativos redirecionam imediatamente dentro do guia e mantêm noindex', async () => {
  const destination = guideStates.find(state => state.uf === 'AL').path;
  const response = redirectGuide(destination);
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), destination);
  const html = await response.text();
  assert.match(html, /content="noindex, nofollow"/);
  assert.ok(html.includes('content="0;url=' + destination + '"'));
  assert.throws(() => redirectGuide('//example.com/'));
});

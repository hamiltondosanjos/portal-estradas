import { test } from 'node:test';
import assert from 'node:assert/strict';
import { experts, qaItems } from '../src/lib/collaborators-data.ts';
import { matchesExpert } from '../src/lib/collaborators.ts';

test('quadro preserva seis colaboradores e associa respostas demonstrativas aos perfis', () => {
  assert.equal(experts.length, 6);
  assert.equal(new Set(experts.map(e => e.id)).size, 6);
  assert.ok(experts.every(e => e.fullBio && e.credentials.length));
  assert.equal(experts.filter(e => e.source).length, 5);
  assert.deepEqual(experts.filter(e => !e.recentArticles.length).map(e => e.id), ['diniz', 'garonce']);
  assert.equal(qaItems.length, 3);
  assert.ok(qaItems.every(q => experts.some(e => e.name === q.expertName)));
});

test('busca encontra nomes e temas ignorando acentos e caixa', () => {
  const find = query => experts.filter(e => matchesExpert(e, query, 'Todos')).map(e => e.id);
  assert.deepEqual(find('KLEINUBING'), ['kleinubing']);
  assert.deepEqual(find('medicina trafego'), ['szymanski']);
  assert.deepEqual(find('frete'), ['pedrosa']);
  assert.deepEqual(find('tema inexistente zzz'), []);
});

test('busca e especialidade combinam sem misturar categorias', () => {
  assert.equal(experts.filter(e => matchesExpert(e, '', 'Segurança Viária')).length, 2);
  assert.equal(experts.filter(e => matchesExpert(e, '', 'Engenharia & Perícia')).length, 1);
  assert.deepEqual(experts.filter(e => matchesExpert(e, 'rodrigo', 'Engenharia & Perícia')).map(e => e.id), ['kleinubing']);
  assert.equal(experts.filter(e => matchesExpert(e, 'rodrigo', 'Segurança Viária')).length, 0);
  assert.equal(experts.filter(e => matchesExpert(e, '   ', 'Todos')).length, 6);
});

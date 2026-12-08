import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHomeCommunity } from '../src/lib/community.ts';

test('home demonstrativa não consulta rede nem inventa escolha editorial real', async () => {
  process.env.ESTRADAS_DEMO = 'true';
  const original = globalThis.fetch;
  globalThis.fetch = () => { throw Error('rede proibida'); };
  try { assert.deepEqual(await getHomeCommunity(), { poll: null, featured: null }); }
  finally { delete process.env.ESTRADAS_DEMO; globalThis.fetch = original; }
});

test('consulta somente endpoint local e recusa redirecionamentos', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'http://estradas-headless.local/wp-json/estradas-community/v1/home');
    assert.equal(options.redirect, 'error');
    return Response.json({ poll: { id: 12, question: 'Pergunta?', options: ['Sim', 'Não'] }, featured: null });
  };
  try { assert.equal((await getHomeCommunity()).poll.id, 12); }
  finally { globalThis.fetch = original; }
});

test('dados inválidos e plugin ausente deixam espaços vazios', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ poll: { id: 1, question: 'x', options: ['Só uma'] }, featured: { id: 1 } });
    assert.deepEqual(await getHomeCommunity(), { poll: null, featured: null });
    globalThis.fetch = async () => new Response('', { status: 404 });
    assert.deepEqual(await getHomeCommunity(), { poll: null, featured: null });
    globalThis.fetch = async () => new Response('', { status: 500 });
    await assert.rejects(getHomeCommunity(), /HTTP 500/);
  } finally { globalThis.fetch = original; }
});

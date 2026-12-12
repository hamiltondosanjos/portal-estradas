import test from 'node:test';
import assert from 'node:assert/strict';
import { getArticlePolls, listPolls } from '../src/lib/polls.ts';
import { httpUrl, pollHref } from '../src/lib/poll-contract.ts';
import { readPollResults, sendPollVote } from '../src/lib/poll-client.ts';
import { trackPoll } from '../src/lib/poll-analytics.ts';

const origin = 'http://estradas-headless.local';
const poll = (id, status = 'active') => ({
  id, slug: `enquete-${id}`, question: 'Qual opção?', format: 'multiple', max_choices: 2,
  status, template: 'classic', options: [{ id: 31, label: 'A' }, { id: 34, label: 'B' }],
});

function withFetch(t, mock) {
  const original = globalThis.fetch;
  globalThis.fetch = mock;
  t.after(() => { globalThis.fetch = original; });
}

test('a Central lê a origem local, segue a paginação e filtra enquetes privadas', async t => {
  const requests = [];
  withFetch(t, async (url, init) => {
    const target = new URL(url);
    requests.push(target.searchParams.get('page'));
    assert.equal(target.origin, origin);
    assert.equal(target.pathname, '/wp-json/estradas-enquetes/v1/polls');
    assert.equal(target.searchParams.get('surface'), 'hub');
    assert.equal(init.method, 'GET');
    assert.equal(init.redirect, 'error');
    const items = requests.length === 1 ? [poll(1), poll(2, 'draft')] : [poll(3, 'closed')];
    return Response.json({ items, total_pages: 2 });
  });
  const result = await listPolls('hub');
  assert.equal(result.unavailable, false);
  assert.deepEqual(requests, ['1', '2']);
  assert.deepEqual(result.items.map(item => item.id), [1, 3]);
});

test('demonstração e build de homologação somente leitura não consultam o plugin', async t => {
  withFetch(t, () => assert.fail('O modo não deve consultar a rede'));
  for (const mode of ['ESTRADAS_DEMO', 'ESTRADAS_STAGING']) {
    const old = process.env[mode];
    try {
      process.env[mode] = 'true';
      assert.deepEqual(await listPolls('home'), { items: [], unavailable: false });
      assert.deepEqual(await getArticlePolls({ estradas_enquete: { poll_id: 1, template: 'classic' } }), []);
    } finally {
      if (old === undefined) delete process.env[mode];
      else process.env[mode] = old;
    }
  }
});

test('matéria só exibe vínculos públicos, na ordem editorial e com o modelo do bloco', async t => {
  const requested = [];
  withFetch(t, async url => {
    const id = Number(url.split('/').at(-1));
    requested.push(id);
    return id === 8 ? new Response(null, { status: 404 }) : Response.json(poll(id));
  });
  const article = {
    estradas_enquete: { poll_id: 19, template: 'classic' },
    estradas_enquetes: [
      { poll_id: 7, template: 'visual' }, { poll_id: 8, template: 'classic' },
      { poll_id: 7, template: 'compact' }, { poll_id: 9, template: 'featured' },
    ],
  };
  const results = await getArticlePolls(article);
  assert.deepEqual(requested, [7, 8, 9]);
  assert.deepEqual(results.map(({ id, template }) => [id, template]), [[7, 'visual'], [9, 'featured']]);
  assert.deepEqual((await getArticlePolls({ estradas_enquete: article.estradas_enquete })).map(item => item.id), [19]);
});

test('falha da API fica distinta da ausência de enquetes', async t => {
  withFetch(t, async () => new Response(null, { status: 503 }));
  assert.deepEqual(await listPolls('home'), { items: [], unavailable: true });
});

test('voto usa IDs, contexto editorial, chave idempotente e o cookie de mesma origem', async t => {
  withFetch(t, async (url, init) => {
    assert.equal(url, '/polls-api/polls/7/votes');
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'same-origin');
    assert.equal(init.headers['X-Estradas-Idempotency-Key'], 'vote-1');
    assert.deepEqual(JSON.parse(init.body), {
      option_ids: [31, 34], placement: 'article', article_id: 17, challenge_token: 'challenge',
    });
    return Response.json({ poll_id: 7, accepted: true, results_available: true, idempotent_replay: true });
  });
  const vote = await sendPollVote(7, { option_ids: [31, 34], placement: 'article', article_id: 17, challenge_token: 'challenge' }, 'vote-1');
  assert.equal(vote.idempotent_replay, true);
});

test('resultados protegidos continuam como erro de autorização', async t => {
  withFetch(t, async (url, init) => {
    assert.equal(url, '/polls-api/polls/7/results');
    assert.equal(init.cache, 'no-store');
    return Response.json({ code: 'poll_results_hidden' }, { status: 403 });
  });
  await assert.rejects(readPollResults(7), { code: 'poll_results_hidden' });
});

test('eventos agregados exigem consentimento e usam apenas os campos públicos da enquete', async t => {
  const previous = globalThis.window;
  const dataLayer = [];
  const requests = [];
  globalThis.window = { dataLayer };
  t.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
  withFetch(t, async (path, init) => {
    requests.push({ path, body: JSON.parse(init.body), credentials: init.credentials });
    return Response.json({ accepted: true }, { status: 202 });
  });

  const context = { poll_id: 7, surface: 'article', template: 'visual', article_id: 17 };
  trackPoll(context, 'view');
  assert.deepEqual(dataLayer, []);
  assert.deepEqual(requests, []);
  dataLayer.push({ estradas_analytics_allowed: true });
  trackPoll(context, 'view');
  trackPoll(context, 'vote');
  assert.deepEqual(dataLayer.slice(1).map(entry => entry.event), ['poll_view', 'poll_vote']);
  assert.deepEqual(requests, [{
    path: '/polls-api/polls/7/events',
    body: { event_type: 'view', surface: 'article', template: 'visual', article_id: 17 },
    credentials: 'omit',
  }]);

  dataLayer.push({ estradas_analytics_allowed: false });
  trackPoll(context, 'share');
  assert.equal(dataLayer.at(-1).estradas_analytics_allowed, false);
  assert.equal(requests.length, 1);
});

test('links de imagens e compartilhamento recusam esquemas e hosts inesperados', () => {
  assert.equal(httpUrl('javascript:alert(1)'), undefined);
  assert.equal(httpUrl('http://estradas-headless.local.example.com/media.jpg', 'estradas-headless.local'), undefined);
  assert.equal(httpUrl('https://www.facebook.com/sharer', 'www.facebook.com'), 'https://www.facebook.com/sharer');
  assert.equal(pollHref('teste'), '/enquetes/teste/');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { getArticlePolls, listPolls } from '../src/lib/polls.ts';
import { httpUrl, pollErrorMessage, pollHref, pollRobots } from '../src/lib/poll-contract.ts';
import { createIdempotencyKey, createPollClient, fetchPollList, normalizeClientBase } from '../src/lib/poll-client.ts';
import { getPollsApiOrigin, parsePollsOrigin, pollsClientBase, pollsServerBase } from '../src/lib/polls-config.ts';
import { trackPoll } from '../src/lib/poll-analytics.ts';

const origin = 'http://estradas-headless.local';
const poll = (id, status = 'active') => ({
  id, slug: `enquete-${id}`, question: 'Qual opção?', format: 'multiple', max_choices: 2,
  status, results_visibility: 'after_vote', template: 'classic', options: [{ id: 31, label: 'A' }, { id: 34, label: 'B' }],
});

function withEnv(t, values) {
  const previous = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

const homolog = 'https://wp-homolog.sosestradas.com.br';
const local = createPollClient('/polls-api');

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

test('demonstração não consulta o plugin de enquetes', async t => {
  withFetch(t, () => assert.fail('O modo não deve consultar a rede'));
  withEnv(t, { ESTRADAS_DEMO: 'true' });
  assert.equal(getPollsApiOrigin(), null);
  assert.deepEqual(await listPolls('home'), { items: [], unavailable: false });
  assert.deepEqual(await getArticlePolls({ estradas_enquete: { poll_id: 1, template: 'classic' } }), []);
});

test('homologação lê as enquetes da origem configurada e não mistura vínculos de matéria', async t => {
  withEnv(t, { ESTRADAS_STAGING: 'true', ESTRADAS_DEMO: undefined, ESTRADAS_POLLS_API_ORIGIN: homolog, ESTRADAS_WP_ORIGIN: undefined });
  const urls = [];
  withFetch(t, async url => {
    urls.push(String(url));
    return Response.json({ items: [poll(4)], total_pages: 1 });
  });
  const result = await listPolls('home');
  assert.deepEqual(result.items.map(item => item.id), [4]);
  assert.equal(urls[0], `${homolog}/wp-json/estradas-enquetes/v1/polls?per_page=50&surface=home&page=1`);
  // As notícias vêm de estradas.com.br; IDs de enquete de outro WordPress não são usados.
  assert.deepEqual(await getArticlePolls({ estradas_enquete: { poll_id: 4, template: 'classic' } }), []);
  assert.equal(urls.length, 1);
  assert.equal(pollsServerBase(), `${homolog}/wp-json/estradas-enquetes/v1`);
  assert.equal(pollsClientBase(), `${homolog}/wp-json/estradas-enquetes/v1`);
});

test('homologação sem origem configurada deixa as enquetes desligadas', t => {
  withEnv(t, { ESTRADAS_STAGING: 'true', ESTRADAS_DEMO: undefined, ESTRADAS_POLLS_API_ORIGIN: undefined });
  assert.equal(getPollsApiOrigin(), null);
});

test('origem das enquetes exige HTTPS, sem caminho nem credenciais', () => {
  assert.equal(parsePollsOrigin(undefined), null);
  assert.equal(parsePollsOrigin(' https://wp-homolog.sosestradas.com.br/ '), homolog);
  assert.equal(parsePollsOrigin('https://estradas.com.br'), 'https://estradas.com.br');
  assert.equal(parsePollsOrigin('http://estradas-headless.local'), 'http://estradas-headless.local');
  assert.throws(() => parsePollsOrigin('http://wp-homolog.sosestradas.com.br'), /HTTPS/);
  assert.throws(() => parsePollsOrigin('https://user:senha@wp-homolog.sosestradas.com.br'), /credenciais/);
  assert.throws(() => parsePollsOrigin('https://wp-homolog.sosestradas.com.br/wp-json'), /caminho/);
  assert.throws(() => parsePollsOrigin('http://estradas-headless.local', true), /LocalWP/);
  assert.throws(() => parsePollsOrigin('não é url'), /inválida/);
});

test('LocalWP usa o proxy de desenvolvimento e outras origens chamam a API direto', () => {
  assert.equal(pollsClientBase('http://estradas-headless.local'), '/polls-api');
  assert.equal(pollsClientBase(homolog), `${homolog}/wp-json/estradas-enquetes/v1`);
  assert.equal(pollsClientBase(null), null);
  assert.equal(normalizeClientBase(`${homolog}/wp-json/estradas-enquetes/v1/`), `${homolog}/wp-json/estradas-enquetes/v1`);
  assert.throws(() => normalizeClientBase('http://wp-homolog.sosestradas.com.br/wp-json/estradas-enquetes/v1'));
  assert.throws(() => normalizeClientBase('https://exemplo.com/outra-api'));
  assert.throws(() => normalizeClientBase(''));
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

test('voto usa IDs, contexto editorial, chave idempotente e envia o cookie do votante', async t => {
  withFetch(t, async (url, init) => {
    assert.equal(url, `${homolog}/wp-json/estradas-enquetes/v1/polls/7/votes`);
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'include');
    assert.equal(init.headers['Content-Type'], 'application/json');
    assert.equal(init.headers['X-Estradas-Idempotency-Key'], 'vote-1');
    assert.deepEqual(JSON.parse(init.body), {
      option_ids: [31, 34], placement: 'article', article_id: 17, challenge_token: 'challenge',
    });
    return Response.json({ poll_id: 7, accepted: true, results_available: true, idempotent_replay: true });
  });
  const client = createPollClient(`${homolog}/wp-json/estradas-enquetes/v1`);
  const vote = await client.vote(7, { option_ids: [31, 34], placement: 'article', article_id: 17, challenge_token: 'challenge' }, 'vote-1');
  assert.equal(vote.idempotent_replay, true);
});

test('resultados protegidos continuam como erro de autorização', async t => {
  withFetch(t, async (url, init) => {
    assert.equal(url, '/polls-api/polls/7/results');
    assert.equal(init.cache, 'no-store');
    return Response.json({ code: 'poll_results_hidden' }, { status: 403 });
  });
  await assert.rejects(local.readResults(7), { code: 'poll_results_hidden', status: 403 });
});

test('erros 400/403/409/429/503 viram mensagens amigáveis, com Retry-After', async t => {
  const cases = [
    [400, { code: 'rest_invalid_param', data: { status: 400 } }, 'A escolha enviada não é válida'],
    [403, { code: 'poll_results_hidden', data: { status: 403 } }, 'Os resultados ainda não estão disponíveis'],
    [409, { code: 'poll_already_voted', data: { status: 409 } }, 'Você já votou nesta enquete'],
    [409, { code: 'poll_not_accepting_votes', data: { status: 409 } }, 'não está recebendo votos'],
    [429, { code: 'poll_rate_limited', data: { status: 429 } }, 'Aguarde 12 s'],
    [503, { code: 'poll_service_unavailable', data: { status: 503 } }, 'Votação indisponível no momento'],
    [503, null, 'Votação indisponível no momento'],
  ];
  for (const [status, body, expected] of cases) {
    withFetch(t, async () => new Response(body === null ? 'erro' : JSON.stringify(body), {
      status, headers: { 'Content-Type': 'application/json', 'Retry-After': '12' },
    }));
    const error = await local.vote(7, { option_ids: [31], placement: 'home' }, 'k').catch(failure => failure);
    assert.equal(error.status, status);
    assert.match(pollErrorMessage(error.code, error.status, error.retryAfter), new RegExp(expected));
  }
});

test('tempo esgotado e falha de rede não quebram a página', async t => {
  withFetch(t, (url, init) => new Promise((resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(init.signal.reason));
  }));
  const slow = createPollClient('/polls-api', 20);
  const timeout = await slow.readStatus(7).catch(error => error);
  assert.equal(timeout.code, 'poll_timeout');
  assert.match(pollErrorMessage(timeout.code), /demorou a responder/);

  withFetch(t, async () => { throw new TypeError('Failed to fetch'); });
  const offline = await local.readStatus(7).catch(error => error);
  assert.equal(offline.code, 'poll_network_error');
});

test('API de enquetes fora do ar mostra "Votação indisponível no momento" (D2)', async t => {
  const down = [
    ['plugin desativado (rest_no_route)', 404, JSON.stringify({ code: 'rest_no_route', message: 'Nenhuma rota', data: { status: 404 } })],
    ['404 do servidor sem JSON', 404, '<html>404</html>'],
    ['WordPress sem banco (wp_die)', 500, JSON.stringify({ code: 'wp_die', data: { status: 500 } })],
    ['proxy 502', 502, 'Bad Gateway'],
    ['serviço do plugin indisponível', 503, JSON.stringify({ code: 'poll_service_unavailable', data: { status: 503 } })],
  ];
  for (const [label, status, body] of down) {
    withFetch(t, async () => new Response(body, { status, headers: { 'Content-Type': 'application/json' } }));
    for (const call of [() => local.readStatus(7), () => local.vote(7, { option_ids: [31], placement: 'home' }, 'k')]) {
      const error = await call().catch(failure => failure);
      assert.equal(error.code, 'poll_service_unavailable', label);
      assert.match(pollErrorMessage(error.code, error.status), /^Votação indisponível no momento/, label);
      assert.doesNotMatch(pollErrorMessage(error.code, error.status), /não está mais disponível/, label);
    }
  }

  withFetch(t, async () => { throw new TypeError('Failed to fetch'); });
  const offline = await local.readStatus(7).catch(error => error);
  assert.match(pollErrorMessage(offline.code), /^Votação indisponível no momento/);

  withFetch(t, async () => new Response(JSON.stringify({ code: 'poll_not_found', data: { status: 404 } }), { status: 404 }));
  const gone = await local.readStatus(7).catch(error => error);
  assert.equal(gone.code, 'poll_not_found');
  assert.match(pollErrorMessage(gone.code, gone.status), /não está mais disponível/);
});

test('voto recusado pelo servidor ou de outra enquete não é tratado como aceito', async t => {
  withFetch(t, async () => Response.json({ poll_id: 8, accepted: true, results_available: true, idempotent_replay: false }, { status: 201 }));
  await assert.rejects(local.vote(7, { option_ids: [31], placement: 'hub' }, 'k'), { code: 'poll_request_failed' });
});

test('chave de idempotência respeita o formato do plugin', () => {
  const key = createIdempotencyKey();
  assert.match(key, /^[A-Za-z0-9._:-]{1,64}$/);
  assert.notEqual(key, createIdempotencyKey());
});

test('robots da enquete fica noindex fora de produção e segue a API em produção', () => {
  assert.equal(pollRobots('index,follow', false), 'noindex, nofollow');
  assert.equal(pollRobots('index,follow', true), 'index, follow');
  assert.equal(pollRobots('noindex,follow', true), 'noindex, follow');
  assert.equal(pollRobots(undefined, true), 'noindex, follow');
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
  const base = `${homolog}/wp-json/estradas-enquetes/v1`;
  trackPoll(context, 'view', base);
  assert.deepEqual(dataLayer, []);
  assert.deepEqual(requests, []);
  dataLayer.push({ estradas_analytics_allowed: true });
  trackPoll(context, 'view', base);
  trackPoll(context, 'vote', base);
  assert.deepEqual(dataLayer.slice(1).map(entry => entry.event), ['poll_view', 'poll_vote']);
  assert.deepEqual(requests, [{
    path: `${base}/polls/7/events`,
    body: { event_type: 'view', surface: 'article', template: 'visual', article_id: 17 },
    credentials: 'omit',
  }]);

  dataLayer.push({ estradas_analytics_allowed: false });
  trackPoll(context, 'share', base);
  assert.equal(dataLayer.at(-1).estradas_analytics_allowed, false);
  assert.equal(requests.length, 1);
});

test('links de imagens e compartilhamento recusam esquemas e hosts inesperados', () => {
  assert.equal(httpUrl('javascript:alert(1)'), undefined);
  assert.equal(httpUrl('http://estradas-headless.local.example.com/media.jpg', 'estradas-headless.local'), undefined);
  assert.equal(httpUrl('https://www.facebook.com/sharer', 'www.facebook.com'), 'https://www.facebook.com/sharer');
  assert.equal(pollHref('teste'), '/enquetes/teste/');
});

test('lista ao vivo da Capa e da Central segue páginas, sem cookie, e descarta itens inválidos', async t => {
  const pages = [];
  withFetch(t, async (url, init) => {
    const target = new URL(url);
    assert.equal(target.origin + target.pathname, `${homolog}/wp-json/estradas-enquetes/v1/polls`);
    assert.equal(target.searchParams.get('surface'), 'hub');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.redirect, 'error');
    pages.push(target.searchParams.get('page'));
    const items = target.searchParams.get('page') === '1' ? [poll(4), { id: 5, slug: 'Sem Formato' }] : [poll(6), poll(4)];
    return Response.json({ items, total_pages: 2 });
  });
  const list = await fetchPollList(`${homolog}/wp-json/estradas-enquetes/v1`, 'hub');
  assert.deepEqual(pages, ['1', '2']);
  assert.deepEqual(list.map(item => item.id), [4, 6]);
});

test('lista ao vivo fora do ar vira erro tratável e a página mantém a lista do build', async t => {
  withFetch(t, async () => Response.json({ code: 'poll_service_unavailable', data: { status: 503 } }, { status: 503 }));
  const error = await fetchPollList('/polls-api', 'home').catch(failure => failure);
  assert.equal(error.code, 'poll_service_unavailable');
  assert.equal(error.status, 503);
  withFetch(t, async () => Response.json({ items: 'x' }));
  await assert.rejects(fetchPollList('/polls-api', 'home'), { code: 'poll_request_failed' });
});

test('lista ao vivo respeita o limite de páginas', async t => {
  let calls = 0;
  withFetch(t, async () => { calls++; return Response.json({ items: [poll(calls)], total_pages: 99 }); });
  const list = await fetchPollList('/polls-api', 'hub');
  assert.equal(calls, 5);
  assert.equal(list.length, 5);
});

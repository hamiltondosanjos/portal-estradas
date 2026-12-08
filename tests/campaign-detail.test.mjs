import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignFormats, examplePollOptions, exampleSupporters, exampleComments, impactStats } from '../src/lib/campaign-detail-data.ts';
import { formatFilename, pollTotalVotes, pollPercentage, validateEmail } from '../src/lib/campaign-detail.ts';

test('dados da campanha preservam 4 formatos, 3 indicadores, 3 apoiadores, 4 opções de enquete e 2 comentários de exemplo', () => {
  assert.equal(impactStats.length, 3);
  assert.equal(campaignFormats.length, 4);
  assert.equal(new Set(campaignFormats.map(f => f.id)).size, 4);
  assert.equal(exampleSupporters.length, 3);
  assert.equal(examplePollOptions.length, 4);
  assert.equal(exampleComments.length, 2);
});

test('seletor de versão retorna o nome de arquivo correspondente', () => {
  const feed = campaignFormats[0];
  assert.equal(formatFilename(feed, 'ready'), 'sos_estradas_mega_feed_1080x1080.png');
  assert.equal(formatFilename(feed, 'brand'), 'sos_estradas_mega_feed_SUA_LOGO.png');
});

test('cálculo de enquete soma votos e trata total zerado com segurança', () => {
  const total = pollTotalVotes(examplePollOptions);
  assert.equal(total, 1124);
  assert.equal(pollPercentage(382, total), 34);
  assert.equal(pollPercentage(0, 0), 0);
  assert.equal(pollPercentage(5, 0), 0);
});

test('validação básica de e-mail para teste do formulário de apoiador', () => {
  assert.equal(validateEmail('comunicacao@empresa.com.br'), true);
  assert.equal(validateEmail('  contato@transporte.org '), true);
  assert.equal(validateEmail(''), false);
  assert.equal(validateEmail('email-invalido'), false);
  assert.equal(validateEmail('a b@empresa.com'), false);
});

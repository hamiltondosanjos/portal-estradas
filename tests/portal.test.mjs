import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesNews, orderComments } from '../src/lib/portal-ui.ts';

test('busca combina categoria e termos, ignorando acentos e caixa', () => {
  const text = 'Pedágio na BR-116: obras em São Paulo';
  assert.equal(matchesNews(text, 'Notícias', 'sao pedagio', 'Notícias'), true);
  assert.equal(matchesNews(text, 'Notícias', 'BR-101', 'Todas'), false);
  assert.equal(matchesNews(text, 'Notícias', '', 'Destaques'), false);
  assert.equal(matchesNews(text, 'Notícias', '  ', 'Todas'), true);
});

test('comentários fixados precedem ordenação e filtro editorial não inventa respostas', () => {
  const comments = [
    { id: 1, likes: 1, timestamp: 1, pinned: true, officialReply: '' },
    { id: 2, likes: 8, timestamp: 2, pinned: false, officialReply: 'Exemplo' },
    { id: 3, likes: 2, timestamp: 3, pinned: false, officialReply: '' },
  ];
  assert.deepEqual(orderComments(comments, 'likes').map(c => c.id), [1, 2, 3]);
  assert.deepEqual(orderComments(comments, 'recent').map(c => c.id), [1, 3, 2]);
  assert.deepEqual(orderComments(comments, 'editorial').map(c => c.id), [2]);
  assert.deepEqual(comments.map(c => c.id), [1, 2, 3]);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  archivePublications,
  askExpertArchivePath,
  askExpertArchiveSource,
  checklistItems,
  relatedPublications,
  transportComparisons,
  transportGuidePath,
  transportGuideSource,
} from '../src/lib/ask-expert-data.ts';
import { checklistProgress } from '../src/lib/ask-expert.ts';

test('guia e arquivo local usam os caminhos públicos da série', () => {
  assert.equal(new URL(transportGuideSource).pathname, transportGuidePath);
  assert.equal(new URL(askExpertArchiveSource).pathname, askExpertArchivePath);
});

test('grade reúne 14 matérias da categoria, com capas locais, datas e destinos publicados', () => {
  assert.equal(archivePublications.length, 14);
  assert.equal(new Set(archivePublications.map(publication => publication.url)).size, 14);
  assert.equal(relatedPublications.length, 4);
  for (const publication of [...archivePublications, ...relatedPublications]) {
    assert.equal(new URL(publication.url).origin, 'https://estradas.com.br');
    assert.ok(publication.title);
  }
  for (const publication of archivePublications) {
    assert.match(publication.image, /^\/images\/pergunte-a-quem-entende\/.+\.webp$/);
    assert.match(publication.publishedOn, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('comparativo identifica três equipamentos e a lista tem seis itens únicos', () => {
  assert.deepEqual(transportComparisons.map(item => item.label), ['Cegonha', 'Pranchinha', 'Pranchão de três eixos']);
  assert.equal(new Set(checklistItems.map(item => item.id)).size, 6);
});

test('progresso da lista apresenta a contagem de verificações', () => {
  assert.deepEqual(checklistProgress(0, 6), { count: 0, label: '0 de 6 itens conferidos' });
  assert.deepEqual(checklistProgress(3, 6), { count: 3, label: '3 de 6 itens conferidos' });
  assert.deepEqual(checklistProgress(7, 6), { count: 6, label: '6 de 6 itens conferidos' });
});

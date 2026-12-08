import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aboutKpis,
  aboutPillars,
  timelineMilestones,
  permanentMembers,
  partnerEntities,
  nextStepCards,
} from '../src/lib/about-data.ts';
import { getTimelineMilestone, getPermanentMember } from '../src/lib/about.ts';

test('dados do Quem Somos preservam 3 KPIs, 4 pilares, 4 marcos, 4 colaboradores permanentes, 2 entidades e 3 próximos passos', () => {
  assert.equal(aboutKpis.length, 3);
  assert.equal(aboutPillars.length, 4);
  assert.equal(timelineMilestones.length, 4);
  assert.equal(permanentMembers.length, 4);
  assert.equal(partnerEntities.length, 2);
  assert.equal(nextStepCards.length, 3);
  assert.equal(permanentMembers.find(m => m.id === 'kleinubing')?.name, 'Rodrigo Kleinübing');
  for (const member of permanentMembers) {
    assert.ok(member.photo.startsWith('/images/collaborators/'), member.id);
    assert.ok(member.profileHref.startsWith('/colaboradores/'), member.id);
  }
});

test('seleção de marco da linha do tempo limita índices fora do intervalo', () => {
  assert.equal(getTimelineMilestone(0).year, '2000');
  assert.equal(getTimelineMilestone(3).year, '2023 – 2026');
  assert.equal(getTimelineMilestone(-2).year, '2000');
  assert.equal(getTimelineMilestone(99).year, '2023 – 2026');
});

test('busca de colaborador permanente por ID', () => {
  assert.equal(getPermanentMember('rodolfo')?.name, 'Rodolfo Alberto Rizzotto');
  assert.equal(getPermanentMember('inexistente'), null);
});

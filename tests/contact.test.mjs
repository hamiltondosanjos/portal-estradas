import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  blockedFreeDomains,
  contactFaqs,
  contactSubjects,
  directChannels,
  emergencyContacts,
  MESSAGE_MAX_LENGTH,
} from '../src/lib/contact-data.ts';
import {
  getContactSubject,
  validateContactEmail,
  validateContactSubmission,
} from '../src/lib/contact.ts';

test('dados do Fale Conosco trazem emergência, 5 assuntos, canais diretos e 4 FAQs', () => {
  assert.equal(emergencyContacts.length, 3);
  assert.deepEqual(
    emergencyContacts.map(item => item.number),
    ['191', '192', '193'],
  );
  assert.equal(contactSubjects.length, 5);
  assert.equal(directChannels.length, 3);
  assert.equal(contactFaqs.length, 4);
  assert.equal(contactFaqs[0].defaultOpen, true);
  assert.ok(blockedFreeDomains.includes('gmail.com'));
});

test('getContactSubject encontra assunto por id e faz fallback seguro para redacao', () => {
  assert.equal(getContactSubject('sipe').id, 'sipe');
  assert.equal(getContactSubject('sos').spanFull, true);
  assert.equal(getContactSubject('inexistente').id, 'redacao');
});

test('validateContactEmail exige domínio corporativo apenas no assunto SIPE', () => {
  const gmailRedacao = validateContactEmail('motorista@gmail.com', 'redacao');
  assert.equal(gmailRedacao.valid, true);
  assert.equal(gmailRedacao.kind, 'neutral');

  const gmailSipe = validateContactEmail('motorista@gmail.com', 'sipe');
  assert.equal(gmailSipe.valid, false);
  assert.equal(gmailSipe.kind, 'error');
  assert.match(gmailSipe.message, /@gmail\.com/);

  const corpSipe = validateContactEmail('comercial@transportadora.com.br', 'sipe');
  assert.equal(corpSipe.valid, true);
  assert.equal(corpSipe.kind, 'ok');

  const invalid = validateContactEmail('sem-arroba', 'redacao');
  assert.equal(invalid.valid, false);
  assert.equal(invalid.kind, 'error');
});

test('validateContactSubmission valida campos obrigatórios, limite e retorna setor de destino', () => {
  const missingName = validateContactSubmission({
    subjectId: 'redacao',
    name: '   ',
    email: 'leitor@gmail.com',
    message: 'Relato de obra',
  });
  assert.equal(missingName.valid, false);
  assert.equal(missingName.field, 'name');

  const blockedSipe = validateContactSubmission({
    subjectId: 'sipe',
    name: 'Carlos',
    email: 'carlos@hotmail.com',
    message: 'Quero cotação do SIPE',
  });
  assert.equal(blockedSipe.valid, false);
  assert.equal(blockedSipe.field, 'email');

  const tooLong = validateContactSubmission({
    subjectId: 'marketing',
    name: 'Ana',
    email: 'ana@empresa.com.br',
    message: 'a'.repeat(MESSAGE_MAX_LENGTH + 1),
  });
  assert.equal(tooLong.valid, false);
  assert.equal(tooLong.field, 'message');

  const valid = validateContactSubmission({
    subjectId: 'sipe',
    name: 'Carlos Eduardo',
    email: 'carlos@frota.com.br',
    message: 'Gostaria de informações sobre assinatura anual do SIPE.',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.subject.email, 'pedagios@estradas.com.br');
});

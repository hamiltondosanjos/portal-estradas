import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTollPreview, corporateEmailState } from '../src/lib/tolls.ts';

test('prévia calcula por eixo, mantém cobrança só eletrônica e filtra por UF', () => {
  const all = calculateTollPreview('Todos', 6);
  assert.equal(all.length, 6);
  assert.equal(all[0].manual, 24.6);
  assert.equal(all[0].tag, 23.4);
  assert.equal(calculateTollPreview('SP', 6).length, 3);
  assert.equal(calculateTollPreview('PR', 6)[0].tag, 60.42);
  assert.equal(calculateTollPreview('SP', 9)[1].tag, 117.99);
  assert.equal(all.at(-1).manual, null);
  assert.equal(all.at(-1).tag, 50.4);
  assert.equal(calculateTollPreview('MG', 2)[0].manual, 6.2);
  assert.equal(calculateTollPreview('AC', 6).length, 0);
  assert.throws(() => calculateTollPreview('Todos', 0));
});

test('e-mail rejeita formato inválido, espaços internos e provedores pessoais', () => {
  for (const email of ['', 'nome', 'a@@empresa.com.br', 'a b@empresa.com.br', 'a@empresa..com', 'a@-empresa.com', 'nome@gmail.com', 'NOME@HOTMAIL.COM', 'nome@sub.yahoo.com.br']) {
    assert.equal(corporateEmailState(email).valid, false, email);
  }
  assert.equal(corporateEmailState('').kind, 'empty');
  assert.equal(corporateEmailState('  nome@empresa.com.br ').valid, true);
  assert.equal(corporateEmailState('nome+logistica@sub.empresa.com.br').valid, true);
  assert.doesNotMatch(corporateEmailState('nome@empresa.com.br').message, /verificado|validado/i);
});

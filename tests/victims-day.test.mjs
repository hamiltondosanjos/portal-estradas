import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  heroKpis,
  comparisonBars,
  impactTranslations,
  unPillars,
  monumentFaqs,
  exampleTributes,
  initialCandleExampleCount,
} from '../src/lib/victims-day-data.ts';
import { getImpactTranslation, formatMemoryLabel, candleCounterLabel } from '../src/lib/victims-day.ts';

test('dados do Dia Mundial das Vítimas preservam KPIs, barras, tradutor, pilares, FAQs e 3 homenagens de exemplo', () => {
  assert.equal(heroKpis.length, 3);
  assert.equal(comparisonBars.length, 3);
  assert.equal(impactTranslations.length, 3);
  assert.equal(unPillars.length, 3);
  assert.equal(monumentFaqs.length, 3);
  assert.equal(exampleTributes.length, 3);
  assert.equal(initialCandleExampleCount, 148);
});

test('tradutor de impacto retorna o texto correspondente para dia, hora e decada', () => {
  assert.equal(getImpactTranslation('dia').num, '55 famílias / dia');
  assert.equal(getImpactTranslation('hora').num, '+2 vidas / hora');
  assert.equal(getImpactTranslation('decada').num, '200 mil brasileiros');
});

test('formatação de homenagem e contador de velas', () => {
  assert.equal(formatMemoryLabel('  meu irmão Lucas '), 'Em memória de meu irmão Lucas');
  assert.equal(formatMemoryLabel('   '), 'Compromisso pela vida');
  assert.match(candleCounterLabel(148, false), /148.*exemplo/i);
  assert.match(candleCounterLabel(149, true), /149.*memória/i);
});

import { impactTranslations, type TranslatorKey } from './victims-day-data.ts';

export function getImpactTranslation(key: TranslatorKey) {
  return impactTranslations.find(item => item.key === key) ?? impactTranslations[0];
}

export function formatMemoryLabel(memory: string): string {
  const cleaned = memory.trim();
  return cleaned ? `Em memória de ${cleaned}` : 'Compromisso pela vida';
}

export function candleCounterLabel(count: number, hasLocalAddition: boolean): string {
  const formatted = count.toLocaleString('pt-BR');
  return hasLocalAddition
    ? `${formatted} velas (exemplos + teste em memória)`
    : `${formatted} velas de exemplo no mural`;
}

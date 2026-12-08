import { archiveGuides, transportComparisons, type TransportType } from './ask-expert-data.ts';

export function getTransportComparison(key: TransportType) {
  return transportComparisons.find(item => item.key === key) ?? transportComparisons[0];
}

export function safetyMeterState(checked: number, total: number): {
  percent: number;
  tone: 'idle' | 'warn' | 'good' | 'complete';
  scoreLabel: string;
  feedback: string;
} {
  const safeTotal = Math.max(1, total);
  const safeChecked = Math.max(0, Math.min(checked, safeTotal));
  const percent = Math.round((safeChecked / safeTotal) * 100);
  const scoreLabel = `${safeChecked}/${safeTotal} itens verificados`;

  if (safeChecked === 0) {
    return { percent, tone: 'idle', scoreLabel, feedback: 'Marque os itens abaixo para avaliar se a contratação está segura.' };
  }
  if (safeChecked <= Math.floor(safeTotal / 2)) {
    return { percent, tone: 'warn', scoreLabel, feedback: 'Atenção: ainda faltam garantias essenciais. Solicite os documentos pendentes antes de fechar.' };
  }
  if (safeChecked < safeTotal) {
    return { percent, tone: 'good', scoreLabel, feedback: 'Bom caminho! Faltam apenas alguns detalhes para uma contratação mais segura.' };
  }
  return { percent, tone: 'complete', scoreLabel, feedback: 'Excelente! Todos os 6 critérios de segurança foram verificados.' };
}

export function filterArchiveGuides(category: string, includeExtra: boolean) {
  return archiveGuides.filter(guide => {
    const allowedExtra = includeExtra || !guide.extra;
    const matchCat = category === 'Todas' || guide.cat === category;
    return allowedExtra && matchCat;
  });
}

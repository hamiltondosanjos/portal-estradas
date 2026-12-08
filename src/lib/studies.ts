import { nationalStudies, radarChartSeries, type NationalStudy, type RadarMetric } from './studies-data.ts';

export const normalizeStudySearch = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

export function matchesStudy(
  study: Pick<NationalStudy, 'title' | 'summary' | 'category' | 'kpi'>,
  query: string,
  category: string,
): boolean {
  const haystack = normalizeStudySearch(`${study.title} ${study.summary} ${study.category} ${study.kpi}`);
  const terms = normalizeStudySearch(query).trim().split(/\s+/).filter(Boolean);
  return (category === 'Todos' || study.category === category) && terms.every(term => haystack.includes(term));
}

export function filterStudies(query: string, category: string) {
  return nationalStudies.filter(study => matchesStudy(study, query, category));
}

export function chartBarPercent(value: number, metric: RadarMetric): number {
  const max = radarChartSeries[metric].max;
  if (max <= 0 || value <= 0) return 0;
  return Math.min(100, Math.round((value / max) * 100));
}

export function studiesCountLabel(count: number): string {
  return `${count} ${count === 1 ? 'estudo encontrado' : 'estudos encontrados'}`;
}

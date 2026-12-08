import { states } from './highway-guide-data.ts';
import type { GuideEntry } from './highway-guide-data';

export function resolveGuideState(uf: string | null) {
  return states.find(state => state.uf === uf) ?? states.find(state => state.uf === 'SP')!;
}

export function matchesGuideEntry(entry: GuideEntry, query: string, filter: string): boolean {
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const searchable = normalize([entry.name, entry.regionLabel, entry.summary, entry.details, ...(entry.highways ?? [])].join(' '));
  const matchesFilter = filter === 'Todas' || (filter === 'Free Flow' ? entry.freeFlow === true : entry.regions?.includes(filter) === true);
  return matchesFilter &&
    query.trim().split(/\s+/).every(term => searchable.includes(normalize(term)));
}

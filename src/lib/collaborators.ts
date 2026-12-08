import type { Expert } from './collaborators-data';

export function matchesExpert(expert: Expert, query: string, category: string): boolean {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const text = normalize([expert.name, expert.category, expert.role, expert.bio, expert.fullBio, ...expert.credentials, ...expert.recentArticles].join(' '));
  return (category === 'Todos' || expert.category === category) &&
    normalize(query).trim().split(/\s+/).every(term => text.includes(term));
}

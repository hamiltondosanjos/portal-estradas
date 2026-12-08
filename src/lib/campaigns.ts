import { campaigns } from './campaigns-data.ts';

export const normalizeSearch = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

/** Busca por todos os termos (ignorando acentos/caixa) em título, categoria e resumo. */
export function matchesCampaign(campaign: { title: string; category: string; summary: string }, query: string, category: string): boolean {
  const text = normalizeSearch(`${campaign.title} ${campaign.category} ${campaign.summary}`);
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  return (category === 'Todas' || campaign.category === category) && terms.every(term => text.includes(term));
}

export function filterCampaigns(query: string, category: string) {
  return campaigns.filter(campaign => matchesCampaign(campaign, query, category));
}

export const resultsLabel = (shown: number, total: number) =>
  `Exibindo ${shown} de ${total} ${total === 1 ? 'campanha' : 'campanhas'}`;

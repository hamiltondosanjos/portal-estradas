export function matchesNews(text: string, category: string, query: string, selected: string): boolean {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  return (selected === 'Todas' || category === selected) &&
    normalize(query).trim().split(/\s+/).every(term => normalize(text).includes(term));
}

export function orderComments<T extends { likes: number; timestamp: number; pinned: boolean; officialReply: string }>(items: T[], sort: string): T[] {
  return items.filter(item => sort !== 'editorial' || item.officialReply).sort((a, b) =>
    Number(b.pinned) - Number(a.pinned) || (sort === 'recent' ? b.timestamp - a.timestamp : b.likes - a.likes));
}

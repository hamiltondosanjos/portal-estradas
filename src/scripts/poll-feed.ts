// Capa e Central: troca a lista gerada no build pela lista ao vivo da API.
// Se a API falhar, a lista do build continua na página (nada quebra).
import { fetchPollList } from '../lib/poll-client';
import { buildPollCard } from '../lib/poll-card';
import { setupPoll } from './live-poll';

async function syncFeed(feed: HTMLElement) {
  const surface = feed.dataset.pollFeed;
  const apiBase = feed.dataset.apiBase;
  const items = feed.querySelector<HTMLElement>('[data-poll-feed-items]');
  const empty = feed.querySelector<HTMLElement>('[data-poll-feed-empty]');
  if ((surface !== 'home' && surface !== 'hub') || !apiBase || !items) return;
  let knownSlugs: string[] = [];
  try {
    knownSlugs = JSON.parse(feed.dataset.knownSlugs ?? '[]');
  } catch { /* sem páginas conhecidas */ }
  const known = new Set(knownSlugs);

  let polls;
  try {
    polls = await fetchPollList(apiBase, surface);
  } catch {
    feed.dataset.pollFeedState = 'build';
    return;
  }

  const existing = new Map<number, HTMLElement>();
  items.querySelectorAll<HTMLElement>(':scope > [data-live-poll]').forEach(card => existing.set(Number(card.dataset.livePoll), card));
  const ordered = polls.map(poll => existing.get(poll.id) ?? buildPollCard(poll, {
    surface, apiBase, mediaHost: feed.dataset.mediaHost || undefined, hasDetailPage: known.has(poll.slug),
  }));
  // Enquetes que saíram da lista (encerradas e arquivadas, por exemplo) deixam a página.
  existing.forEach((card, id) => { if (!polls.some(poll => poll.id === id)) card.remove(); });
  ordered.forEach(card => items.append(card));
  ordered.forEach(setupPoll);
  if (empty) {
    empty.hidden = ordered.length > 0;
    const message = empty.querySelector<HTMLElement>('[data-poll-feed-message]');
    if (message && !ordered.length) message.textContent = feed.dataset.emptyMessage ?? '';
  }
  feed.dataset.pollFeedState = 'live';
}

document.querySelectorAll<HTMLElement>('[data-poll-feed]').forEach(feed => void syncFeed(feed));

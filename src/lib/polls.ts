import { getWordPressOrigin } from './wordpress.ts';
import { getPollsApiOrigin, pollsServerBase } from './polls-config.ts';
import { isPollTemplate, positiveId } from './poll-contract.ts';
import type { PollReference, PollSurface, PublicPoll } from './poll-contract.ts';

export function pollsEnabled(): boolean {
  return getPollsApiOrigin() !== null;
}

// Os vínculos de matéria (IDs de enquete) só valem no mesmo WordPress que
// publicou a matéria. Na homologação as notícias vêm de estradas.com.br e as
// enquetes do wp-homolog, então o quadro da matéria fica desligado.
export function articlePollsEnabled(): boolean {
  const origin = getPollsApiOrigin();
  return origin !== null && origin === getWordPressOrigin();
}

function isPublicPoll(value: unknown): value is PublicPoll {
  const poll = value as Partial<PublicPoll> | null;
  return positiveId(poll?.id) && typeof poll.slug === 'string' && /^[a-z0-9-]+$/.test(poll.slug)
    && typeof poll.question === 'string' && positiveId(poll.max_choices)
    && ['always', 'after_vote', 'after_close'].includes(poll.results_visibility ?? '')
    && isPollTemplate(poll.template) && ['single', 'multiple', 'image'].includes(poll.format ?? '')
    && ['scheduled', 'active', 'paused', 'closed'].includes(poll.status ?? '')
    && Array.isArray(poll.options) && poll.options.length >= 2
    && poll.options.every(option => positiveId(option?.id) && typeof option.label === 'string');
}


async function readPolls(path: string): Promise<unknown> {
  const base = pollsServerBase();
  if (!base) throw new Error('API de enquetes desligada neste build.');
  const response = await fetch(base + path, {
    method: 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`API de enquetes respondeu com HTTP ${response.status}.`);
  return response.json();
}

export async function listPolls(surface?: Exclude<PollSurface, 'article'>) {
  const items: PublicPoll[] = [];
  if (!pollsEnabled()) return { items, unavailable: false };

  // A lista pública também fornece os slugs para as rotas estáticas individuais.
  const query = new URLSearchParams({ per_page: '50' });
  if (surface) query.set('surface', surface);
  try {
    let lastPage = 1;
    for (let page = 1; page <= lastPage; page++) {
      query.set('page', String(page));
      const result = await readPolls(`/polls?${query}`) as { items?: unknown[]; total_pages?: number } | null;
      const totalPages = result?.total_pages;
      if (!Array.isArray(result?.items) || typeof totalPages !== 'number' || !Number.isSafeInteger(totalPages) || totalPages < 0) {
        throw new Error('Lista de enquetes inválida.');
      }
      lastPage = totalPages;
      items.push(...result.items.filter(isPublicPoll));
    }
    return { items, unavailable: false };
  } catch {
    return { items, unavailable: true };
  }
}

export async function getArticlePolls(post: {
  estradas_enquete?: PollReference | null;
  estradas_enquetes?: PollReference[];
}): Promise<PublicPoll[]> {
  if (!articlePollsEnabled()) return [];
  const references = Array.isArray(post.estradas_enquetes) && post.estradas_enquetes.length
    ? post.estradas_enquetes : [post.estradas_enquete];
  const distinct = new Map<number, PollReference>();
  for (const reference of references) {
    if (reference && positiveId(reference.poll_id) && !distinct.has(reference.poll_id)) {
      distinct.set(reference.poll_id, reference);
    }
  }
  const found = await Promise.allSettled([...distinct.values()].map(async reference => {
    const poll = await readPolls(`/polls/${reference.poll_id}`);
    if (!isPublicPoll(poll) || poll.id !== reference.poll_id) return null;
    return isPollTemplate(reference.template) ? { ...poll, template: reference.template } : poll;
  }));
  return found.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
}

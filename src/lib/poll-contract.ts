export type PollSurface = 'home' | 'article' | 'hub';
export type PollTemplate = 'classic' | 'compact' | 'featured' | 'visual';
export type PollState = 'scheduled' | 'active' | 'paused' | 'closed';
export type ResultsVisibility = 'always' | 'after_vote' | 'after_close';

export interface PollReference {
  poll_id: number;
  template: PollTemplate;
}

export interface PublicPoll {
  id: number;
  slug: string;
  question: string;
  description: string | null;
  format: 'single' | 'multiple' | 'image';
  max_choices: number;
  status: PollState;
  results_visibility: ResultsVisibility;
  template: PollTemplate;
  canonical_url: string;
  accepting_votes?: boolean;
  results_available?: boolean;
  seo: { title: string; description: string; og_title: string; og_description: string; og_image: string | null; robots?: string };
  share: { url?: string; text?: string; whatsapp: string; facebook: string; x: string };
  options: Array<{ id: number; label: string; media: { url: string; alt: string; width?: number | null; height?: number | null } | null }>;
}

export interface PollStatus {
  status: PollState;
  accepting_votes: boolean;
  results_visibility: ResultsVisibility;
  results_available: boolean;
  has_voted: boolean;
}

export interface PollResults {
  poll_id?: number;
  total_participants: number;
  total_selections: number;
  percentage_basis: 'participants' | 'selections';
  advisory_notice: string;
  options: Array<{ option_id?: number; label: string; percentage: number; votes: number }>;
}

export const resultsVisibilityLabels: Record<ResultsVisibility, string> = {
  always: 'Resultados visíveis a qualquer momento.',
  after_vote: 'Resultados liberados depois do seu voto.',
  after_close: 'Resultados divulgados quando a votação encerrar.',
};

/**
 * Mensagem amigável para os erros padronizados da API ({ code, data.status }).
 * Cobre 400, 403, 404, 409, 429 e 503, além de falha de rede ou tempo esgotado.
 */
export function pollErrorMessage(code: string, httpStatus = 0, retryAfter = 0): string {
  switch (code) {
    case 'poll_already_voted':
      return 'Você já votou nesta enquete. Obrigado pela participação!';
    case 'poll_not_accepting_votes':
      return 'Esta enquete não está recebendo votos no momento.';
    case 'poll_idempotency_conflict':
      return 'Não foi possível confirmar o voto anterior. Atualize a enquete para conferir.';
    case 'poll_results_hidden':
      return 'Os resultados ainda não estão disponíveis.';
    case 'poll_challenge_required':
    case 'poll_challenge_failed':
      return 'Conclua a verificação de segurança para confirmar o voto.';
    case 'poll_antifraud_blocked':
      return 'A verificação de segurança bloqueou este voto.';
    case 'poll_rate_limited':
      return retryAfter > 0
        ? `Muitas tentativas seguidas. Aguarde ${retryAfter} s e tente novamente.`
        : 'Muitas tentativas seguidas. Aguarde um pouco e tente novamente.';
    case 'poll_service_unavailable':
      return 'As enquetes estão temporariamente fora do ar. Tente novamente em alguns minutos.';
    case 'poll_not_found':
      return 'Esta enquete não está mais disponível.';
    case 'poll_timeout':
      return 'A enquete demorou a responder. Verifique sua conexão e tente novamente.';
    case 'poll_network_error':
      return 'Não foi possível falar com o serviço de enquetes. Verifique sua conexão.';
  }
  if (httpStatus === 400) return 'A escolha enviada não é válida. Revise as alternativas e tente novamente.';
  if (httpStatus === 403) return 'Esta ação não foi autorizada pela enquete.';
  if (httpStatus === 404) return 'Esta enquete não está mais disponível.';
  if (httpStatus === 409) return 'Esta enquete não aceitou o voto. Atualize para conferir a situação.';
  if (httpStatus === 429) return pollErrorMessage('poll_rate_limited', 429, retryAfter);
  if (httpStatus === 503) return pollErrorMessage('poll_service_unavailable');
  return 'Não foi possível concluir a ação. Tente novamente.';
}

/**
 * Robots da página da enquete. Fora de produção (laboratório e homologação)
 * a página é sempre `noindex, nofollow`; em produção vale o que a API indicar.
 */
export function pollRobots(apiRobots: string | undefined, indexable: boolean): string {
  if (!indexable) return 'noindex, nofollow';
  const value = (apiRobots ?? '').toLowerCase().replace(/\s+/g, '');
  return value === 'index,follow' ? 'index, follow' : 'noindex, follow';
}

export const pollStateLabels: Record<PollState, string> = {
  scheduled: 'Agendada',
  active: 'Aberta',
  paused: 'Pausada',
  closed: 'Encerrada',
};

export function pollHref(slug: string): string {
  return `/enquetes/${encodeURIComponent(slug)}/`;
}

export function httpUrl(value: unknown, expectedHost?: string): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return undefined;
    if (expectedHost && url.host !== expectedHost) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

export function positiveId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function isPollTemplate(value: unknown): value is PollTemplate {
  return value === 'classic' || value === 'compact' || value === 'featured' || value === 'visual';
}

/** Confere se um item da API tem o mínimo para virar uma enquete na página. */
export function isPublicPoll(value: unknown): value is PublicPoll {
  const poll = value as Partial<PublicPoll> | null;
  return positiveId(poll?.id) && typeof poll.slug === 'string' && /^[a-z0-9-]+$/.test(poll.slug)
    && typeof poll.question === 'string' && positiveId(poll.max_choices)
    && ['always', 'after_vote', 'after_close'].includes(poll.results_visibility ?? '')
    && isPollTemplate(poll.template) && ['single', 'multiple', 'image'].includes(poll.format ?? '')
    && ['scheduled', 'active', 'paused', 'closed'].includes(poll.status ?? '')
    && Array.isArray(poll.options) && poll.options.length >= 2
    && poll.options.every(option => positiveId(option?.id) && typeof option.label === 'string');
}

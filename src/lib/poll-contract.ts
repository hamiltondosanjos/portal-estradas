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
  template: PollTemplate;
  canonical_url: string;
  seo: { title: string; description: string; og_title: string; og_description: string; og_image: string | null };
  share: { whatsapp: string; facebook: string; x: string };
  options: Array<{ id: number; label: string; media: { url: string; alt: string } | null }>;
}

export interface PollStatus {
  status: PollState;
  accepting_votes: boolean;
  results_visibility: ResultsVisibility;
  results_available: boolean;
  has_voted: boolean;
}

export interface PollResults {
  total_participants: number;
  total_selections: number;
  percentage_basis: 'participants' | 'selections';
  advisory_notice: string;
  options: Array<{ label: string; percentage: number; votes: number }>;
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

import type { PollSurface, PollTemplate } from './poll-contract.ts';

type PollEvent = 'view' | 'start' | 'vote' | 'results_view' | 'share' | 'error';
type DataLayer = Array<{ estradas_analytics_allowed?: unknown } & Record<string, unknown>>;
type Context = { poll_id: number; template: PollTemplate; surface: PollSurface; article_id?: number };

export function trackPoll(context: Context, event: PollEvent, apiBase = '/polls-api') {
  const layer = (window as Window & { dataLayer?: DataLayer }).dataLayer;
  if (!Array.isArray(layer)) return;
  const permission = layer.findLast(entry => typeof entry?.estradas_analytics_allowed === 'boolean');
  if (permission?.estradas_analytics_allowed !== true) return;
  layer.push({ event: `poll_${event}`, ...context });
  if (event !== 'view' && event !== 'start' && event !== 'share') return;
  void fetch(`${apiBase}/polls/${context.poll_id}/events`, {
    method: 'POST',
    redirect: 'error',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event_type: event,
      surface: context.surface,
      template: context.template,
      article_id: context.article_id,
    }),
    keepalive: true,
  }).catch(() => undefined);
}

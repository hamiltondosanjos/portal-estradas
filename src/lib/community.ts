import { isDemoMode, isStagingMode } from './wordpress.ts';
export interface HomeCommunity {
  poll: { id: number; question: string; options: string[] } | null;
  featured: { id: number; author: string; text: string; slug: string; title: string } | null;
}
export async function getHomeCommunity(): Promise<HomeCommunity> {
  const empty = { poll: null, featured: null };
  if (isDemoMode() || isStagingMode()) return empty;
  const response = await fetch('http://estradas-headless.local/wp-json/estradas-community/v1/home', {
    redirect: 'error', signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404) return empty;
  if (!response.ok) throw new Error(`Comunidade local: HTTP ${response.status}`);
  const data = await response.json();
  const p = data?.poll, f = data?.featured;
  return {
    poll: Number.isSafeInteger(p?.id) && p.id > 0 && typeof p.question === 'string' &&
      Array.isArray(p.options) && p.options.length >= 2 && p.options.every((o: unknown) => typeof o === 'string' && o.trim()) ? p : null,
    featured: Number.isSafeInteger(f?.id) && f.id > 0 &&
      ['author', 'text', 'slug', 'title'].every(k => typeof f[k] === 'string' && f[k].trim()) ? f : null,
  };
}

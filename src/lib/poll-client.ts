import { isPublicPoll, positiveId } from './poll-contract.ts';
import type { PollResults, PollStatus, PollSurface, PublicPoll } from './poll-contract.ts';

export type VoteRequest = {
  option_ids: number[];
  placement: PollSurface;
  article_id?: number;
  challenge_token?: string;
};

export type VoteResult = { poll_id: number; accepted: boolean; results_available: boolean; idempotent_replay: boolean };

export const POLL_TIMEOUT_MS = 10000;

/**
 * Código de erro normalizado. Só os códigos próprios do plugin (`poll_*`) são
 * levados ao pé da letra; uma rota inexistente (`rest_no_route`, plugin
 * desativado), um 404/5xx sem corpo do plugin ou uma página de erro do servidor
 * significam que o serviço de enquetes está fora do ar, não que a enquete sumiu.
 */
export function apiErrorCode(httpStatus: number, code: unknown): string {
  if (typeof code === 'string' && code.startsWith('poll_')) return code;
  if (httpStatus === 404 || httpStatus >= 500) return 'poll_service_unavailable';
  return typeof code === 'string' ? code : 'poll_request_failed';
}

export class PollRequestError extends Error {
  readonly code: string;
  readonly status: number;
  readonly data: Record<string, unknown>;
  readonly retryAfter: number;

  constructor(code: string, data: Record<string, unknown> = {}, retryAfter = 0, status = 0) {
    super(code);
    this.code = code;
    this.data = data;
    this.retryAfter = retryAfter;
    this.status = status;
  }
}

/** Aceita a base relativa do proxy local (/polls-api) ou uma URL HTTPS do namespace. */
export function normalizeClientBase(base: string | undefined): string {
  const value = base?.trim().replace(/\/+$/, '') ?? '';
  if (value === '/polls-api') return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && url.pathname.endsWith('/wp-json/estradas-enquetes/v1')) {
      return url.origin + url.pathname;
    }
  } catch { /* cai no erro abaixo */ }
  throw new PollRequestError('poll_request_failed');
}

/** Chave de idempotência aceita pelo plugin: até 64 caracteres [A-Za-z0-9._:-]. */
export function createIdempotencyKey(): string {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `astro-${random}`.replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 64);
}

export function createPollClient(baseInput: string, timeoutMs = POLL_TIMEOUT_MS) {
  const base = normalizeClientBase(baseInput);

  async function request<T>(id: number, action: 'status' | 'results' | 'votes', vote?: VoteRequest, key?: string): Promise<T> {
    if (!positiveId(id)) throw new PollRequestError('poll_request_failed');
    let response: Response;
    try {
      response = await fetch(`${base}/polls/${id}/${action}`, {
        method: vote ? 'POST' : 'GET',
        // O cookie HttpOnly do votante é enviado também quando a API está em outro subdomínio.
        credentials: 'include',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutMs),
        headers: vote && key ? { 'Content-Type': 'application/json', 'X-Estradas-Idempotency-Key': key } : undefined,
        body: vote ? JSON.stringify(vote) : undefined,
      });
    } catch (error) {
      const name = (error as { name?: string } | null)?.name;
      throw new PollRequestError(name === 'TimeoutError' || name === 'AbortError' ? 'poll_timeout' : 'poll_network_error');
    }
    const data = await response.json().catch(() => null);
    if (!response.ok || data === null) {
      throw new PollRequestError(
        apiErrorCode(response.status, data?.code),
        data?.data && typeof data.data === 'object' ? data.data : {},
        Number(response.headers.get('Retry-After')) || 0,
        response.status,
      );
    }
    return data as T;
  }

  return {
    base,
    readStatus: (id: number) => request<PollStatus>(id, 'status'),
    readResults: (id: number) => request<PollResults>(id, 'results'),
    async vote(id: number, vote: VoteRequest, key: string): Promise<VoteResult> {
      const result = await request<VoteResult>(id, 'votes', vote, key);
      if (result.accepted !== true || result.poll_id !== id) throw new PollRequestError('poll_request_failed');
      return result;
    },
  };
}

export type PollClient = ReturnType<typeof createPollClient>;

export const LIVE_LIST_MAX_PAGES = 5;

/**
 * Lista pública ao vivo (GET /polls?surface=home|hub), usada pela Capa e pela
 * Central para mostrar enquetes criadas depois do build. Não envia cookie:
 * a lista é pública e pode vir do cache da API.
 */
export async function fetchPollList(
  baseInput: string,
  surface: 'home' | 'hub',
  timeoutMs = POLL_TIMEOUT_MS,
): Promise<PublicPoll[]> {
  const base = normalizeClientBase(baseInput);
  const items: PublicPoll[] = [];
  let lastPage = 1;
  for (let page = 1; page <= Math.min(lastPage, LIVE_LIST_MAX_PAGES); page++) {
    const query = new URLSearchParams({ surface, per_page: '50', page: String(page) });
    let response: Response;
    try {
      response = await fetch(`${base}/polls?${query}`, {
        method: 'GET',
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const name = (error as { name?: string } | null)?.name;
      throw new PollRequestError(name === 'TimeoutError' || name === 'AbortError' ? 'poll_timeout' : 'poll_network_error');
    }
    const data = await response.json().catch(() => null) as { items?: unknown; total_pages?: unknown; code?: unknown } | null;
    if (!response.ok || !Array.isArray(data?.items) || typeof data?.total_pages !== 'number') {
      throw new PollRequestError(
        apiErrorCode(response.status, data?.code),
        {}, Number(response.headers.get('Retry-After')) || 0, response.status,
      );
    }
    lastPage = data.total_pages;
    items.push(...data.items.filter(isPublicPoll));
  }
  const seen = new Set<number>();
  return items.filter(poll => !seen.has(poll.id) && seen.add(poll.id));
}

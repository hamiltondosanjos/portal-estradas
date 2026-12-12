import { positiveId } from './poll-contract.ts';
import type { PollResults, PollStatus, PollSurface } from './poll-contract.ts';

type VoteRequest = {
  option_ids: number[];
  placement: PollSurface;
  article_id?: number;
  challenge_token?: string;
};

export class PollRequestError extends Error {
  readonly code: string;
  readonly data: Record<string, unknown>;
  readonly retryAfter: number;

  constructor(code: string, data: Record<string, unknown> = {}, retryAfter = 0) {
    super(code);
    this.code = code;
    this.data = data;
    this.retryAfter = retryAfter;
  }
}

async function request<T>(id: number, action: 'status' | 'results' | 'votes', vote?: VoteRequest, key?: string): Promise<T> {
  if (!positiveId(id)) throw new PollRequestError('poll_request_failed');
  const response = await fetch(`/polls-api/polls/${id}/${action}`, {
    method: vote ? 'POST' : 'GET',
    credentials: 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    headers: vote && key ? { 'Content-Type': 'application/json', 'X-Estradas-Idempotency-Key': key } : undefined,
    body: vote ? JSON.stringify(vote) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new PollRequestError(
      typeof data?.code === 'string' ? data.code : 'poll_request_failed',
      data?.data ?? {},
      Number(response.headers.get('Retry-After')) || 0,
    );
  }
  return data as T;
}

export const readPollStatus = (id: number) => request<PollStatus>(id, 'status');
export const readPollResults = (id: number) => request<PollResults>(id, 'results');

export async function sendPollVote(id: number, vote: VoteRequest, key: string) {
  const result = await request<{ poll_id: number; accepted: boolean; results_available: boolean; idempotent_replay: boolean }>(id, 'votes', vote, key);
  if (result.accepted !== true || result.poll_id !== id) throw new PollRequestError('poll_request_failed');
  return result;
}

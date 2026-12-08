import type { CampaignFormat, KitVersion, PollOption } from './campaign-detail-data.ts';

export function formatFilename(format: Pick<CampaignFormat, 'fileReady' | 'fileBrand'>, version: KitVersion): string {
  return version === 'brand' ? format.fileBrand : format.fileReady;
}

export function pollTotalVotes(options: Pick<PollOption, 'votes'>[]): number {
  return options.reduce((sum, option) => sum + option.votes, 0);
}

export function pollPercentage(votes: number, total: number): number {
  if (total <= 0 || votes <= 0) return 0;
  return Math.round((votes / total) * 100);
}

export function validateEmail(value: string): boolean {
  const email = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

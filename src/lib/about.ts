import { permanentMembers, timelineMilestones } from './about-data.ts';

export function getTimelineMilestone(index: number) {
  const safeIndex = Math.max(0, Math.min(index, timelineMilestones.length - 1));
  return timelineMilestones[safeIndex];
}

export function getPermanentMember(id: string) {
  return permanentMembers.find(member => member.id === id) ?? null;
}

import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import type { PointEvent, PointReason } from './pointTypes.ts';

export type { PointEvent, PointReason } from './pointTypes.ts';

export const POINT_RULES: Array<{ reason: PointReason; points: number; action: string; why: string }> = [
  { reason: 'SAVE_LEAD', points: 5, action: 'Save a lead', why: 'You marked a real business worth a demo.' },
  { reason: 'GENERATE_DEMO', points: 15, action: 'Generate an AI demo', why: 'A reviewable site exists before anyone is contacted.' },
  { reason: 'APPROVE_DEMO', points: 10, action: 'Approve a demo', why: 'You checked the draft before it left the desk.' },
  { reason: 'SEND_OUTREACH', points: 20, action: 'Send outreach', why: 'Email, WhatsApp, or a logged call went out with the demo.' },
  { reason: 'INTERESTED_REPLY', points: 25, action: 'Log an interested reply', why: 'The owner answered and the lead is warm.' },
  { reason: 'START_PROJECT', points: 40, action: 'Open a project from outreach', why: 'A warm lead became paid work with a written scope.' },
  { reason: 'ACCEPT_REQUEST', points: 30, action: 'Start an inbound request', why: 'You took a customer request and opened the project.' },
  { reason: 'AI_REPLY', points: 8, action: 'Send an AI-assisted reply', why: 'A drafted response went out in your name, after you read it.' },
  { reason: 'COMPLETE_MILESTONE', points: 20, action: 'Record a milestone approval', why: 'The client signed off a piece of the work.' },
  { reason: 'APPROVE_TEMPLATE', points: 10, action: 'Approve a demo template', why: 'The layout was chosen before the demo was finished.' },
  { reason: 'COMPLETE_PROJECT', points: 35, action: 'Mark a project completed', why: 'The job is delivered, not just started.' },
  { reason: 'INVOICE_PAID', points: 25, action: 'Record a paid invoice', why: 'Collected money is the proof the work landed.' },
  { reason: 'PUBLISH_PORTFOLIO', points: 15, action: 'Publish a portfolio piece', why: 'A finished job is visible to the next customer.' },
];

export const RANKS: Array<{ name: string; min: number; note: string }> = [
  { name: 'Scout', min: 0, note: 'Learning the desk. Demos stay in draft until you approve them.' },
  { name: 'Ranger', min: 150, note: 'You can run outreach on approved demos without a second pair of eyes.' },
  { name: 'Specialist', min: 280, note: 'Warm replies and finished milestones are expected, not occasional.' },
  { name: 'Principal', min: 450, note: 'You are judged on conversion and client sign-off, not on volume of drafts.' },
];

export function pointsTotal(freelancerId: string): number {
  return getDb()
    .pointEvents.filter((e) => e.freelancerId === freelancerId)
    .reduce((sum, e) => sum + e.points, 0);
}

export function rankFor(total: number) {
  const current = [...RANKS].reverse().find((r) => total >= r.min) ?? RANKS[0];
  const next = RANKS.find((r) => r.min > current.min);
  const span = next ? next.min - current.min : 1;
  const into = total - current.min;
  const pct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return { current, next, pct, remaining: next ? next.min - total : 0 };
}

export const pointsService = {
  total: pointsTotal,
  rank: (freelancerId: string) => rankFor(pointsTotal(freelancerId)),
  list(freelancerId: string): PointEvent[] {
    return getDb()
      .pointEvents.filter((e) => e.freelancerId === freelancerId)
      .slice()
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },
  /** Awards once per refId. Returns points added, or 0 if this action was already scored. */
  award(freelancerId: string, reason: PointReason, label: string, refId: string): number {
    const rule = POINT_RULES.find((r) => r.reason === reason);
    if (!rule) return 0;
    if (getDb().pointEvents.some((e) => e.freelancerId === freelancerId && e.refId === refId)) return 0;
    updateDb((draft) => {
      if (draft.pointEvents.some((e) => e.freelancerId === freelancerId && e.refId === refId)) return;
      draft.pointEvents.unshift({
        id: uid('pe'),
        freelancerId,
        reason,
        points: rule.points,
        label,
        refId,
        createdAt: nowIso(),
      });
    });
    return rule.points;
  },
};

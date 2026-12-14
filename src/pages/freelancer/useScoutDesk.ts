import { useMemo } from 'react';
import { useDb } from '../../services/mockDb.ts';
import { leadService, type EnrichedLead } from '../../services/leadService.ts';
import { pointsService } from '../../services/pointsService.ts';
import { buildFreelancerView } from '../../services/freelancerService.ts';
import type { Demo, Invoice, Project, Requirement } from '../../types/index.ts';
import type { PortfolioPiece, ScoutChat } from '../../services/deskTypes.ts';
import { SCOUT_RADIUS_KM } from './shared.tsx';

export interface NextAction {
  id: string;
  title: string;
  detail: string;
  to: string;
}

export function useScoutDesk(freelancerId: string) {
  const db = useDb();

  return useMemo(() => {
    const leads = leadService
      .listAll()
      .slice()
      .sort((a, b) => (a.meta.distanceKm ?? 99) - (b.meta.distanceKm ?? 99));
    const inRange = leads.filter((l) => (l.meta.distanceKm ?? 99) <= SCOUT_RADIUS_KM);
    const demos = db.demos.filter((d) => d.freelancerId === freelancerId);
    const demoByBusiness = new Map(demos.map((d) => [d.businessId, d]));
    const projects = db.projects.filter((p) => p.freelancerId === freelancerId);
    const activeProjects = projects.filter((p) => p.status === 'ACTIVE');
    const openReqs = db.requirements
      .filter((r) => r.status === 'OPEN' && (r.visibility === 'PUBLIC' || r.invitedFreelancerIds.includes(freelancerId)))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const myProposals = db.proposals.filter((p) => p.freelancerId === freelancerId && p.status !== 'WITHDRAWN');
    const events = pointsService.list(freelancerId);
    const total = pointsService.total(freelancerId);
    const rank = pointsService.rank(freelancerId);
    const profile = db.freelancers.find((f) => f.id === freelancerId);
    const standing = profile ? buildFreelancerView(profile) : null;

    const saved = leads.filter((l) => l.meta.saved);
    const drafts = saved.filter((l) => demoByBusiness.get(l.business.id)?.status === 'DRAFT');
    const awaiting = saved.filter((l) => l.business.status === 'OUTREACH_SENT');
    const chats = db.chats.filter((c) => c.freelancerId === freelancerId);
    const invoices = db.invoices.filter((i) => i.freelancerId === freelancerId);
    const portfolio = db.portfolio.filter((p) => p.freelancerId === freelancerId);
    const actions = buildActions(
      leads,
      demoByBusiness,
      projects,
      openReqs,
      myProposals.map((p) => p.requirementId),
      chats,
      invoices,
      portfolio
    );

    return {
      db,
      leads,
      inRange,
      demos,
      demoByBusiness,
      projects,
      activeProjects,
      openReqs,
      events,
      total,
      rank,
      standing,
      saved,
      drafts,
      awaiting,
      actions,
      chats,
      invoices,
      portfolio,
    };
  }, [db, freelancerId]);
}

function buildActions(
  leads: EnrichedLead[],
  demos: Map<string, Demo>,
  projects: Project[],
  openReqs: Requirement[],
  proposedReqIds: string[],
  chats: ScoutChat[],
  invoices: Invoice[],
  portfolio: PortfolioPiece[]
): NextAction[] {
  const actions: NextAction[] = [];
  const attention = chats.find((c) => c.mode === 'ATTENTION' || c.unread);
  if (attention) {
    actions.push({
      id: `chat-${attention.id}`,
      title: `Reply in ${attention.title}`,
      detail: attention.mode === 'HUMAN' ? 'You have this thread.' : 'The AI is waiting on you.',
      to: `/f/chats?id=${attention.id}`,
    });
  }
  const overdue = invoices.find((i) => i.status === 'OVERDUE');
  if (overdue) {
    actions.push({
      id: `inv-${overdue.id}`,
      title: `${overdue.invoiceNumber} is overdue`,
      detail: `${overdue.clientName} still owes PKR ${overdue.total.toLocaleString()}.`,
      to: '/f/work?tab=billing',
    });
  }
  const finished = projects.find((p) => p.status === 'COMPLETED' && !portfolio.some((item) => item.projectId === p.id));
  if (finished) {
    actions.push({
      id: `port-${finished.id}`,
      title: `Add ${finished.title} to the portfolio`,
      detail: 'The job is done and not on the public page yet.',
      to: `/f/work?project=${finished.id}`,
    });
  }
  const warm = leads.find(
    (l) => l.business.status === 'RESPONDED' && !projects.some((p) => p.requirementId === `req-out-${l.business.id}`)
  );
  if (warm) {
    actions.push({
      id: `warm-${warm.business.id}`,
      title: `Open a project for ${warm.business.name}`,
      detail: 'They replied to the demo and are not in active work yet.',
      to: `/f/outreach?lead=${warm.business.id}`,
    });
  }
  const draft = leads.find((l) => l.meta.saved && demos.get(l.business.id)?.status === 'DRAFT');
  if (draft) {
    actions.push({
      id: `draft-${draft.business.id}`,
      title: `Approve the ${draft.business.name} demo`,
      detail: 'The draft is ready. Outreach stays blocked until you approve it.',
      to: `/f/outreach?lead=${draft.business.id}`,
    });
  }
  const unanswered = openReqs.find((r) => !proposedReqIds.includes(r.id));
  if (unanswered) {
    actions.push({
      id: `req-${unanswered.id}`,
      title: `Reply to ${unanswered.title}`,
      detail: 'A platform brief is open and you have not pitched it.',
      to: `/f/customers?brief=${unanswered.id}`,
    });
  }
  const waiting = leads.find((l) => l.business.status === 'OUTREACH_SENT');
  if (waiting) {
    actions.push({
      id: `wait-${waiting.business.id}`,
      title: `Check ${waiting.business.name}`,
      detail: 'Outreach is out. Record a reply when the owner responds.',
      to: `/f/outreach?lead=${waiting.business.id}`,
    });
  }
  const ready = leads.find((l) => {
    const demo = demos.get(l.business.id);
    return l.meta.saved && demo?.status === 'PUBLISHED' && l.business.pitch?.status !== 'SENT' && l.business.status !== 'CONVERTED' && l.business.status !== 'RESPONDED';
  });
  if (ready) {
    actions.push({
      id: `send-${ready.business.id}`,
      title: `Send the ${ready.business.name} demo`,
      detail: 'The demo is approved and the message is still on the desk.',
      to: `/f/outreach?lead=${ready.business.id}`,
    });
  }
  return actions.slice(0, 4);
}

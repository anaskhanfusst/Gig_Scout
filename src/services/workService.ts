import type { Business, MilestoneDraft, Requirement } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

export function draftProposal(req: Requirement, freelancerName: string) {
  const price = Math.round((req.budgetMin + req.budgetMax) / 2 / 1000) * 1000;
  const milestones: MilestoneDraft[] = [
    { title: 'Structure and design', amount: Math.round(price * 0.3), dueInDays: 7 },
    { title: 'Build and content', amount: Math.round(price * 0.5), dueInDays: 16 },
    { title: 'Launch', amount: price - Math.round(price * 0.3) - Math.round(price * 0.5), dueInDays: 21 },
  ];
  const letter = `Assalam-o-Alaikum,

I am ${freelancerName}. I can take “${req.title}” as a mobile-first build, with ${req.skills.slice(0, 3).join(', ')} where they actually help the page.

What I would ship:
${req.description.split('\n').filter(Boolean).slice(0, 2).map((line) => `• ${line.trim()}`).join('\n') || '• A single page that states the offer, the hours, and how to enquire.'}

Fee ${req.currency} ${price.toLocaleString()} across three milestones, about three weeks. I will send a preview link before anything goes on a domain.

${freelancerName}`;
  return { price, timelineDays: 21, milestones, letter };
}

export function draftProjectReply(customerText: string, projectTitle: string, freelancerName: string) {
  const clip = customerText.replace(/\s+/g, ' ').trim().slice(0, 140);
  return `Thanks — I have that on ${projectTitle}.

“${clip}”

I will fold it into the open milestone and send a preview before the next working day.

${freelancerName}`;
}

const REPLY_COPY: Record<'INTERESTED' | 'PRICING' | 'NOT_NOW', { text: string; intent: string }> = {
  INTERESTED: {
    text: 'The demo is close to what we need. Can we talk this week about putting it on our domain?',
    intent: 'INTERESTED',
  },
  PRICING: {
    text: 'What would the full site cost, including the domain and a WhatsApp button?',
    intent: 'WANTS_PRICING',
  },
  NOT_NOW: {
    text: 'Not this month. Please check back after the rush.',
    intent: 'NOT_NOW',
  },
};

export const workService = {
  async logOwnerReply(businessId: string, kind: 'INTERESTED' | 'PRICING' | 'NOT_NOW'): Promise<void> {
    return withDelay(() => {
      const copy = REPLY_COPY[kind];
      updateDb((draft) => {
        const b = draft.businesses.find((x) => x.id === businessId);
        if (!b) return;
        b.conversations = [
          ...(b.conversations || []),
          { id: uid('c'), sender: 'owner', text: copy.text, timestamp: nowIso(), intent: copy.intent },
        ];
        b.needsAction = kind !== 'NOT_NOW';
        if (kind === 'NOT_NOW') {
          b.status = b.status === 'OUTREACH_SENT' || b.status === 'RESPONDED' ? 'OUTREACH_SENT' : b.status;
          b.notes = 'Asked to wait. Do not chase this week.';
        } else {
          b.status = 'RESPONDED';
        }
        b.lastRepliedAt = nowIso();
        b.updatedAt = nowIso();
      });
    }, 180);
  },

  async openProjectFromLead(businessId: string, freelancerId: string, price: number): Promise<string> {
    return withDelay(() => {
      const existingReqId = `req-out-${businessId}`;
      const db = getDb();
      const already = db.projects.find((p) => p.requirementId === existingReqId);
      if (already) return already.id;

      const b = db.businesses.find((x) => x.id === businessId);
      if (!b) throw new Error('Lead not found.');
      const agreed = Math.max(10000, Math.round(price));
      let projectId = '';

      updateDb((draft) => {
        const biz = draft.businesses.find((x) => x.id === businessId);
        if (!biz) return;
        const customerId = `cp-${businessId}`;
        if (!draft.customers.some((c) => c.id === customerId)) {
          draft.customers.push({
            id: customerId,
            userId: 'u-outreach',
            companyName: biz.name,
            industry: biz.category,
            location: biz.location,
            phone: biz.phone,
            about: biz.research.description,
          });
        }
        const requirementId = existingReqId;
        if (!draft.requirements.some((r) => r.id === requirementId)) {
          draft.requirements.unshift({
            id: requirementId,
            customerId,
            title: `${biz.name} — website`,
            description: [
              biz.research.description,
              `Scope from the demo: ${biz.research.services.join(', ')}.`,
              biz.notes ? `Owner note: ${biz.notes}` : '',
              `Address: ${biz.address}. Hours: ${biz.research.hours}.`,
            ]
              .filter(Boolean)
              .join('\n'),
            category: biz.category,
            skills: ['React', 'SEO'],
            budgetMin: Math.round(agreed * 0.85),
            budgetMax: Math.round(agreed * 1.1),
            currency: 'PKR',
            deadline: new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0],
            visibility: 'INVITED',
            invitedFreelancerIds: [freelancerId],
            status: 'IN_PROGRESS',
            createdAt: nowIso(),
          });
        }
        const proposalId = `prop-out-${businessId}`;
        if (!draft.proposals.some((p) => p.id === proposalId)) {
          const a = Math.round(agreed * 0.3);
          const build = Math.round(agreed * 0.5);
          draft.proposals.unshift({
            id: proposalId,
            requirementId,
            freelancerId,
            coverLetter: `Demo approved. Building ${biz.name} to the scope discussed in outreach.`,
            price: agreed,
            timelineDays: 21,
            milestones: [
              { title: 'Structure and content', amount: a, dueInDays: 6 },
              { title: 'Build', amount: build, dueInDays: 15 },
              { title: 'Domain launch', amount: agreed - a - build, dueInDays: 21 },
            ],
            status: 'ACCEPTED',
            negotiation: [],
            awaiting: 'CUSTOMER',
            createdAt: nowIso(),
            updatedAt: nowIso(),
          });
        }
        projectId = uid('proj');
        draft.projects.unshift({
          id: projectId,
          proposalId,
          requirementId,
          customerId,
          freelancerId,
          title: `${biz.name} — website`,
          price: agreed,
          currency: 'PKR',
          status: 'ACTIVE',
          startedAt: nowIso(),
          milestones: [
            { id: uid('ms'), title: 'Structure and content', amount: Math.round(agreed * 0.3), dueDate: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0], status: 'IN_PROGRESS' },
            { id: uid('ms'), title: 'Build', amount: Math.round(agreed * 0.5), dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0], status: 'PENDING' },
            { id: uid('ms'), title: 'Domain launch', amount: agreed - Math.round(agreed * 0.3) - Math.round(agreed * 0.5), dueDate: new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0], status: 'PENDING' },
          ],
        });
        biz.status = 'CONVERTED';
        biz.needsAction = false;
        biz.updatedAt = nowIso();
        biz.clientProfile = {
          convertedAt: nowIso(),
          agreedPrice: agreed,
          currency: 'PKR',
          services: biz.research.services.slice(0, 3),
          domain: `${biz.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.pk`,
          hosting: 'Gig Scout',
          paymentStatus: 'PENDING',
          invoices: [],
          notes: biz.notes,
        };
      });
      return projectId;
    }, 280);
  },
};

export function customerLabel(customerId: string): string {
  return getDb().customers.find((c) => c.id === customerId)?.companyName || 'Customer';
}

export function projectOrigin(requirementId: string): 'Outreach' | 'Marketplace' {
  return requirementId.startsWith('req-out-') || requirementId === 'req-out-saffron' ? 'Outreach' : 'Marketplace';
}

export type { Business };

import type {
  CustomerProfile, Requirement, Proposal, MilestoneDraft, Project, MilestoneStatus, Review, ChatAttachment,
} from '../types/index.ts';
import { getDb, updateDb, uid, nowIso, type DbShape } from './mockDb.ts';
import { withDelay } from './delay.ts';
import { aiAssistantService } from './aiAssistantService.ts';

function notify(draft: DbShape, userId: string, text: string, link?: string) {
  draft.notifications.unshift({ id: uid('n'), userId, text, link, read: false, createdAt: nowIso() });
}

export const customerService = {
  getById(customerId: string) {
    const db = getDb();
    const profile = db.customers.find((c) => c.id === customerId);
    const user = profile ? db.users.find((u) => u.id === profile.userId) : undefined;
    return profile && user ? { profile, user } : null;
  },

  async updateProfile(customerId: string, patch: Partial<CustomerProfile>): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const c = draft.customers.find((x) => x.id === customerId);
        if (c) Object.assign(c, patch);
      });
    }, 250);
  },
};

export const requirementService = {
  listForCustomer(customerId: string): Requirement[] {
    return getDb().requirements.filter((r) => r.customerId === customerId);
  },

  listForFreelancer(freelancerId: string): Requirement[] {
    return getDb().requirements.filter(
      (r) =>
        r.visibility === 'PUBLIC' ||
        r.invitedFreelancerIds.includes(freelancerId) ||
        getDb().proposals.some((p) => p.requirementId === r.id && p.freelancerId === freelancerId)
    );
  },

  getById(id: string): Requirement | undefined {
    return getDb().requirements.find((r) => r.id === id);
  },

  async post(input: Omit<Requirement, 'id' | 'status' | 'createdAt'>): Promise<Requirement> {
    return withDelay(() => {
      if (!input.title.trim()) throw new Error('Requirement title is required.');
      if (!input.description.trim()) throw new Error('Please describe your project.');
      const req: Requirement = {
        ...input,
        id: uid('req'),
        status: 'OPEN',
        createdAt: nowIso(),
      };
      updateDb((draft) => {
        draft.requirements.unshift(req);
        const targets =
          req.visibility === 'INVITED'
            ? draft.freelancers.filter((f) => req.invitedFreelancerIds.includes(f.id))
            : draft.freelancers;
        targets.forEach((f) => {
          notify(
            draft,
            f.userId,
            req.visibility === 'INVITED'
              ? `You were invited to "${req.title}"`
              : `New requirement posted: "${req.title}"`,
            '/f/marketplace'
          );
        });
      });
      return req;
    }, 300);
  },

  close(requirementId: string) {
    updateDb((draft) => {
      const r = draft.requirements.find((x) => x.id === requirementId);
      if (r) r.status = 'CLOSED';
    });
  },
};

export const proposalService = {
  listForRequirement(requirementId: string): Proposal[] {
    return getDb().proposals.filter((p) => p.requirementId === requirementId);
  },

  listForCustomer(customerId: string): Proposal[] {
    const db = getDb();
    const myReqIds = new Set(db.requirements.filter((r) => r.customerId === customerId).map((r) => r.id));
    return db.proposals.filter((p) => myReqIds.has(p.requirementId));
  },

  listForFreelancer(freelancerId: string): Proposal[] {
    return getDb().proposals.filter((p) => p.freelancerId === freelancerId);
  },

  async submit(input: {
    requirementId: string;
    freelancerId: string;
    coverLetter: string;
    price: number;
    timelineDays: number;
    milestones: MilestoneDraft[];
  }): Promise<Proposal> {
    return withDelay(() => {
      const db = getDb();
      const req = db.requirements.find((r) => r.id === input.requirementId);
      if (!req) throw new Error('Requirement not found.');
      if (req.status !== 'OPEN') throw new Error('This requirement is no longer accepting proposals.');
      if (db.proposals.some((p) => p.requirementId === req.id && p.freelancerId === input.freelancerId && p.status !== 'WITHDRAWN')) {
        throw new Error('You have already submitted a proposal for this requirement.');
      }
      if (input.price <= 0) throw new Error('Price must be greater than zero.');

      const prop: Proposal = {
        id: uid('prop'),
        requirementId: input.requirementId,
        freelancerId: input.freelancerId,
        coverLetter: input.coverLetter.trim(),
        price: input.price,
        timelineDays: input.timelineDays,
        milestones: input.milestones.length > 0 ? input.milestones : [{ title: 'Full delivery', amount: input.price, dueInDays: input.timelineDays }],
        status: 'SUBMITTED',
        negotiation: [],
        awaiting: 'CUSTOMER',
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };

      updateDb((draft) => {
        draft.proposals.unshift(prop);
        const cust = draft.customers.find((c) => c.id === req.customerId);
        const fp = draft.freelancers.find((f) => f.id === input.freelancerId);
        const fu = fp ? draft.users.find((u) => u.id === fp.userId) : undefined;
        if (cust) {
          notify(draft, cust.userId, `${fu?.name || 'A developer'} sent a proposal for "${req.title}"`, '/c/proposals');
        }
      });
      return prop;
    }, 300);
  },

  async counter(proposalId: string, by: 'CUSTOMER' | 'FREELANCER', price: number, timelineDays: number, note: string): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const p = draft.proposals.find((x) => x.id === proposalId);
        if (!p) throw new Error('Proposal not found.');
        p.status = 'COUNTERED';
        p.price = price;
        p.timelineDays = timelineDays;
        p.awaiting = by === 'CUSTOMER' ? 'FREELANCER' : 'CUSTOMER';
        p.negotiation.push({ id: uid('neg'), by, price, timelineDays, note, createdAt: nowIso() });
        p.updatedAt = nowIso();
        const req = draft.requirements.find((r) => r.id === p.requirementId);
        if (by === 'CUSTOMER') {
          const fp = draft.freelancers.find((f) => f.id === p.freelancerId);
          if (fp) notify(draft, fp.userId, `Counter-offer received on "${req?.title || 'requirement'}"`, '/f/marketplace');
        } else if (req) {
          const cust = draft.customers.find((c) => c.id === req.customerId);
          if (cust) notify(draft, cust.userId, `Updated offer received on "${req.title}"`, '/c/proposals');
        }
      });
    }, 250);
  },

  async accept(proposalId: string): Promise<Project> {
    return withDelay(() => {
      let createdProject!: Project;
      updateDb((draft) => {
        const prop = draft.proposals.find((p) => p.id === proposalId);
        if (!prop) throw new Error('Proposal not found.');
        const req = draft.requirements.find((r) => r.id === prop.requirementId);
        if (!req) throw new Error('Requirement not found.');
        if (draft.proposals.some((p) => p.requirementId === req.id && p.status === 'ACCEPTED')) {
          throw new Error('A proposal has already been accepted for this requirement.');
        }

        prop.status = 'ACCEPTED';
        prop.updatedAt = nowIso();
        req.status = 'IN_PROGRESS';

        // Close other competing proposals
        draft.proposals.forEach((other) => {
          if (other.requirementId === req.id && other.id !== prop.id && (other.status === 'SUBMITTED' || other.status === 'COUNTERED')) {
            other.status = 'NOT_SELECTED';
            other.updatedAt = nowIso();
          }
        });

        createdProject = {
          id: uid('proj'),
          proposalId: prop.id,
          requirementId: req.id,
          customerId: req.customerId,
          freelancerId: prop.freelancerId,
          title: req.title,
          price: prop.price,
          currency: req.currency,
          status: 'ACTIVE',
          startedAt: nowIso(),
          milestones: prop.milestones.map((m, idx) => ({
            id: uid('ms') + idx,
            title: m.title,
            amount: m.amount,
            dueDate: new Date(Date.now() + m.dueInDays * 86400000).toISOString().split('T')[0],
            status: idx === 0 ? 'IN_PROGRESS' : 'PENDING',
          })),
        };
        draft.projects.unshift(createdProject);

        const fp = draft.freelancers.find((f) => f.id === prop.freelancerId);
        if (fp) notify(draft, fp.userId, `Your proposal for "${req.title}" was accepted! Project created.`, `/f/projects/${createdProject.id}`);
      });
      return createdProject;
    }, 350);
  },

  async reject(proposalId: string): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const p = draft.proposals.find((x) => x.id === proposalId);
        if (!p) return;
        p.status = 'REJECTED';
        p.updatedAt = nowIso();
        const fp = draft.freelancers.find((f) => f.id === p.freelancerId);
        const req = draft.requirements.find((r) => r.id === p.requirementId);
        if (fp) notify(draft, fp.userId, `Proposal declined for "${req?.title || 'requirement'}"`, '/f/marketplace');
      });
    }, 200);
  },

  withdraw(proposalId: string) {
    updateDb((draft) => {
      const p = draft.proposals.find((x) => x.id === proposalId);
      if (p) {
        p.status = 'WITHDRAWN';
        p.updatedAt = nowIso();
      }
    });
  },
};

export const projectService = {
  listForCustomer(customerId: string): Project[] {
    return getDb().projects.filter((p) => p.customerId === customerId);
  },

  listForFreelancer(freelancerId: string): Project[] {
    return getDb().projects.filter((p) => p.freelancerId === freelancerId);
  },

  getById(id: string): Project | undefined {
    return getDb().projects.find((p) => p.id === id);
  },

  async updateMilestone(projectId: string, milestoneId: string, status: MilestoneStatus, note?: string): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const proj = draft.projects.find((p) => p.id === projectId);
        if (!proj) throw new Error('Project not found.');
        const ms = proj.milestones.find((m) => m.id === milestoneId);
        if (!ms) throw new Error('Milestone not found.');
        ms.status = status;
        if (note !== undefined) ms.note = note;

        const cust = draft.customers.find((c) => c.id === proj.customerId);
        const fp = draft.freelancers.find((f) => f.id === proj.freelancerId);
        if (status === 'SUBMITTED' && cust) {
          notify(draft, cust.userId, `Milestone "${ms.title}" submitted on "${proj.title}"`, `/c/projects/${proj.id}`);
        }
        if ((status === 'APPROVED' || status === 'CHANGES_REQUESTED') && fp) {
          notify(
            draft,
            fp.userId,
            `Milestone "${ms.title}" ${status === 'APPROVED' ? 'approved' : 'needs changes'} on "${proj.title}"`,
            `/f/projects/${proj.id}`
          );
        }
      });
    }, 250);
  },

  async completeProject(projectId: string): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const proj = draft.projects.find((p) => p.id === projectId);
        if (!proj) throw new Error('Project not found.');
        proj.status = 'COMPLETED';
        proj.completedAt = nowIso();
        proj.milestones.forEach((m) => {
          if (m.status !== 'APPROVED') m.status = 'APPROVED';
        });
        const req = draft.requirements.find((r) => r.id === proj.requirementId);
        if (req) req.status = 'CLOSED';
        const fp = draft.freelancers.find((f) => f.id === proj.freelancerId);
        if (fp) {
          fp.completedProjects += 1;
          notify(draft, fp.userId, `Project "${proj.title}" marked complete!`, `/f/projects/${proj.id}`);
        }
        const cust = draft.customers.find((c) => c.id === proj.customerId);
        if (cust) {
          notify(draft, cust.userId, `Project complete! Leave a review for "${proj.title}".`, '/c/reviews');
        }
      });
    }, 300);
  },
};

export const reviewService = {
  listForFreelancer(freelancerId: string, includeHidden = false): Review[] {
    return getDb().reviews.filter((r) => r.freelancerId === freelancerId && (includeHidden || !r.hidden));
  },

  listByCustomer(customerId: string): Review[] {
    return getDb().reviews.filter((r) => r.customerId === customerId);
  },

  async submit(input: { projectId: string; customerId: string; rating: number; text: string }): Promise<Review> {
    return withDelay(() => {
      const db = getDb();
      const proj = db.projects.find((p) => p.id === input.projectId);
      if (!proj) throw new Error('Project not found.');
      if (proj.customerId !== input.customerId) throw new Error('Only the project customer can review this project.');
      if (proj.status !== 'COMPLETED') throw new Error('Reviews are unlocked once the project is completed.');
      if (db.reviews.some((r) => r.projectId === proj.id)) throw new Error('You have already reviewed this project.');

      const rev: Review = {
        id: uid('rev'),
        projectId: proj.id,
        customerId: input.customerId,
        freelancerId: proj.freelancerId,
        rating: Math.max(1, Math.min(5, Math.round(input.rating))),
        text: input.text.trim(),
        hidden: false,
        createdAt: nowIso(),
      };
      updateDb((draft) => {
        draft.reviews.unshift(rev);
        const fp = draft.freelancers.find((f) => f.id === proj.freelancerId);
        if (fp) notify(draft, fp.userId, `You received a ${rev.rating}★ review on "${proj.title}"`, '/f/profile');
      });
      return rev;
    }, 250);
  },
};

export const messageService = {
  getOrCreateConversation(customerId: string, freelancerId: string, subject: string, contextType: 'GENERAL' | 'REQUIREMENT' | 'PROJECT' = 'GENERAL', contextId?: string) {
    const db = getDb();
    const existing = db.conversations.find(
      (c) => c.customerId === customerId && c.freelancerId === freelancerId && (contextId ? c.contextId === contextId : c.subject === subject)
    );
    if (existing) return existing;
    const conv = { id: uid('conv'), customerId, freelancerId, subject, contextType, contextId, updatedAt: nowIso() };
    updateDb((draft) => {
      draft.conversations.unshift(conv);
    });
    return conv;
  },

  sendMessage(conversationId: string, senderUserId: string, text: string, attachments?: ChatAttachment[]) {
    if (!text.trim() && (!attachments || attachments.length === 0)) return;
    let isFromCustomer = false;
    let isFromFreelancer = false;
    updateDb((draft) => {
      const conv = draft.conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const fp = draft.freelancers.find((f) => f.id === conv.freelancerId);
      const cust = draft.customers.find((c) => c.id === conv.customerId);
      isFromFreelancer = Boolean(fp && fp.userId === senderUserId);
      isFromCustomer = Boolean(cust && cust.userId === senderUserId);
      draft.messages.push({
        id: uid('m'),
        conversationId,
        senderUserId,
        text: text.trim(),
        createdAt: nowIso(),
        readBy: [senderUserId],
        attachments: attachments && attachments.length > 0 ? attachments : undefined,
      });
      conv.updatedAt = nowIso();
    });

    const threadId = `cust:${conversationId}`;
    if (isFromFreelancer) {
      aiAssistantService.onHumanFreelancerMessage(threadId);
    } else if (isFromCustomer) {
      aiAssistantService.onIncomingClientMessage(threadId);
    }
  },
};

export const notificationService = {
  listForUser(userId: string) {
    return getDb().notifications.filter((n) => n.userId === userId);
  },

  markAllRead(userId: string) {
    updateDb((draft) => {
      draft.notifications.forEach((n) => {
        if (n.userId === userId) n.read = true;
      });
    });
  },
};

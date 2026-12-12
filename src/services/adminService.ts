import type { ScoringWeights, UserStatus } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';

export const adminService = {
  setUserStatus(userId: string, status: UserStatus) {
    updateDb((draft) => {
      const u = draft.users.find((x) => x.id === userId);
      if (u) u.status = status;
    });
  },

  setFreelancerVerified(freelancerId: string, verified: boolean) {
    updateDb((draft) => {
      const f = draft.freelancers.find((x) => x.id === freelancerId);
      if (f) {
        f.verified = verified;
        const u = draft.users.find((x) => x.id === f.userId);
        if (u && verified && u.status === 'PENDING_VERIFICATION') u.status = 'ACTIVE';
      }
    });
  },

  setFreelancerRankBoost(freelancerId: string, boost: number) {
    updateDb((draft) => {
      const f = draft.freelancers.find((x) => x.id === freelancerId);
      if (f) f.rankBoost = boost;
    });
  },

  toggleReviewHidden(reviewId: string) {
    updateDb((draft) => {
      const r = draft.reviews.find((x) => x.id === reviewId);
      if (r) r.hidden = !r.hidden;
    });
  },

  unpublishDemo(demoId: string) {
    updateDb((draft) => {
      const d = draft.demos.find((x) => x.id === demoId);
      if (d) {
        d.status = 'UNPUBLISHED';
        d.updatedAt = nowIso();
      }
    });
  },

  addSkillCategory(name: string, type: 'SKILL' | 'BUSINESS_CATEGORY') {
    if (!name.trim()) return;
    updateDb((draft) => {
      if (!draft.skillCategories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase() && c.type === type)) {
        draft.skillCategories.push({ id: uid(type === 'SKILL' ? 'sk' : 'bc'), name: name.trim(), type });
      }
    });
  },

  removeSkillCategory(id: string) {
    updateDb((draft) => {
      draft.skillCategories = draft.skillCategories.filter((c) => c.id !== id);
    });
  },

  updateScoringWeights(weights: ScoringWeights) {
    updateDb((draft) => {
      draft.scoringWeights = { ...weights };
    });
  },

  resolveDispute(disputeId: string, resolution: string) {
    updateDb((draft) => {
      const d = draft.disputes.find((x) => x.id === disputeId);
      if (d) {
        d.status = 'RESOLVED';
        d.resolution = resolution;
      }
    });
  },

  createDispute(projectId: string, raisedBy: 'CUSTOMER' | 'FREELANCER', reason: string) {
    updateDb((draft) => {
      draft.disputes.unshift({ id: uid('dsp'), projectId, raisedBy, reason, status: 'OPEN', createdAt: nowIso() });
    });
  },
};

export function getAdminMetrics() {
  const db = getDb();
  return {
    totalFreelancers: db.freelancers.length,
    verifiedFreelancers: db.freelancers.filter((f) => f.verified).length,
    totalCustomers: db.customers.length,
    totalLeads: db.businesses.length,
    publishedDemos: db.demos.filter((d) => d.status === 'PUBLISHED').length,
    openRequirements: db.requirements.filter((r) => r.status === 'OPEN').length,
    activeProjects: db.projects.filter((p) => p.status === 'ACTIVE').length,
    completedProjects: db.projects.filter((p) => p.status === 'COMPLETED').length,
    totalReviews: db.reviews.length,
    openDisputes: db.disputes.filter((d) => d.status === 'OPEN').length,
    grossVolume: db.projects.reduce((s, p) => s + p.price, 0),
    invoiceVolume: db.invoices.reduce((s, i) => s + i.total, 0),
  };
}

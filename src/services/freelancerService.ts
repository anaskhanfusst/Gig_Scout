import type { FreelancerProfile, PortfolioItem, ExperienceItem, User } from '../types/index.ts';
import { getDb, updateDb, uid } from './mockDb.ts';
import { withDelay } from './delay.ts';

export interface FreelancerWithStats {
  profile: FreelancerProfile;
  user: User;
  avgRating: number;
  reviewCount: number;
  rankScore: number;
}

export interface FreelancerSearchFilters {
  query?: string;
  skill?: string;
  location?: string;
  minRating?: number;
  minExperience?: number;
  maxRate?: number;
  availability?: 'ALL' | 'AVAILABLE' | 'LIMITED';
  sort?: 'rank' | 'rating' | 'rate_asc' | 'rate_desc' | 'experience';
}

export function buildFreelancerView(profile: FreelancerProfile): FreelancerWithStats | null {
  const db = getDb();
  const user = db.users.find((u) => u.id === profile.userId);
  if (!user) return null;
  const reviews = db.reviews.filter((r) => r.freelancerId === profile.id && !r.hidden);
  const reviewCount = reviews.length;
  const avgRating = reviewCount > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviewCount : 0;
  const rankScore = Math.round(
    avgRating * 14 +
      Math.min(20, profile.completedProjects * 1.5) +
      Math.min(10, profile.yearsExperience * 1.2) +
      (profile.verified ? 10 : 0) +
      profile.rankBoost
  );
  return { profile, user, avgRating, reviewCount, rankScore };
}

export const freelancerService = {
  listAll(includeSuspended = false): FreelancerWithStats[] {
    return getDb()
      .freelancers.map(buildFreelancerView)
      .filter((x): x is FreelancerWithStats => !!x && (includeSuspended || x.user.status !== 'SUSPENDED'))
      .sort((a, b) => b.rankScore - a.rankScore);
  },

  search(filters: FreelancerSearchFilters): FreelancerWithStats[] {
    const q = (filters.query || '').trim().toLowerCase();
    let list = this.listAll(false);

    if (q) {
      list = list.filter(
        (x) =>
          x.user.name.toLowerCase().includes(q) ||
          x.profile.headline.toLowerCase().includes(q) ||
          x.profile.skills.some((s) => s.toLowerCase().includes(q)) ||
          x.profile.location.toLowerCase().includes(q)
      );
    }
    if (filters.skill && filters.skill !== 'ALL') {
      list = list.filter((x) => x.profile.skills.includes(filters.skill!));
    }
    if (filters.location && filters.location !== 'ALL') {
      list = list.filter((x) => x.profile.location.toLowerCase() === filters.location!.toLowerCase());
    }
    if (filters.minRating && filters.minRating > 0) {
      list = list.filter((x) => x.avgRating >= filters.minRating!);
    }
    if (filters.minExperience && filters.minExperience > 0) {
      list = list.filter((x) => x.profile.yearsExperience >= filters.minExperience!);
    }
    if (filters.maxRate && filters.maxRate > 0) {
      list = list.filter((x) => x.profile.hourlyRate <= filters.maxRate!);
    }
    if (filters.availability && filters.availability !== 'ALL') {
      list = list.filter((x) => x.profile.availability === filters.availability);
    }

    switch (filters.sort) {
      case 'rating':
        return [...list].sort((a, b) => b.avgRating - a.avgRating);
      case 'rate_asc':
        return [...list].sort((a, b) => a.profile.hourlyRate - b.profile.hourlyRate);
      case 'rate_desc':
        return [...list].sort((a, b) => b.profile.hourlyRate - a.profile.hourlyRate);
      case 'experience':
        return [...list].sort((a, b) => b.profile.yearsExperience - a.profile.yearsExperience);
      default:
        return [...list].sort((a, b) => b.rankScore - a.rankScore);
    }
  },

  getById(freelancerId: string): FreelancerWithStats | null {
    const fp = getDb().freelancers.find((f) => f.id === freelancerId);
    return fp ? buildFreelancerView(fp) : null;
  },

  getByUsername(username: string): FreelancerWithStats | null {
    const fp = getDb().freelancers.find((f) => f.username === username);
    return fp ? buildFreelancerView(fp) : null;
  },

  async updateProfile(freelancerId: string, patch: Partial<FreelancerProfile>): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const fp = draft.freelancers.find((f) => f.id === freelancerId);
        if (fp) Object.assign(fp, patch);
      });
    }, 250);
  },

  addPortfolioItem(freelancerId: string, item: Omit<PortfolioItem, 'id'>) {
    updateDb((draft) => {
      const fp = draft.freelancers.find((f) => f.id === freelancerId);
      if (fp) fp.portfolio.unshift({ ...item, id: uid('pf') });
    });
  },

  removePortfolioItem(freelancerId: string, itemId: string) {
    updateDb((draft) => {
      const fp = draft.freelancers.find((f) => f.id === freelancerId);
      if (fp) fp.portfolio = fp.portfolio.filter((p) => p.id !== itemId);
    });
  },

  addExperience(freelancerId: string, item: Omit<ExperienceItem, 'id'>) {
    updateDb((draft) => {
      const fp = draft.freelancers.find((f) => f.id === freelancerId);
      if (fp) fp.experience.unshift({ ...item, id: uid('ex') });
    });
  },

  removeExperience(freelancerId: string, itemId: string) {
    updateDb((draft) => {
      const fp = draft.freelancers.find((f) => f.id === freelancerId);
      if (fp) fp.experience = fp.experience.filter((e) => e.id !== itemId);
    });
  },
};

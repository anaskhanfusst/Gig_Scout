import type { Business, BusinessStatus, LeadStream, ScoringWeights } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso, type LeadMeta, type WebsiteStatus } from './mockDb.ts';
import { withDelay } from './delay.ts';

export interface DiscoveryFilters {
  country: string;
  city: string;
  area?: string;
  category: string;
  stream?: LeadStream;
}

export interface EnrichedLead {
  business: Business;
  meta: LeadMeta;
  computedScore: number;
}

export function computeOpportunityScore(
  b: Business,
  meta: LeadMeta,
  weights: ScoringWeights
): { total: number; factors: Array<{ label: string; points: number; max: number; note: string }> } {
  const maxTotal =
    weights.noWebsite +
    weights.rating +
    weights.reviews +
    weights.socialPresence +
    weights.photos +
    weights.completeness;

  const websitePoints =
    meta.websiteStatus === 'NONE'
      ? weights.noWebsite
      : meta.websiteStatus === 'BROKEN' || meta.websiteStatus === 'UNDER_CONSTRUCTION'
      ? weights.brokenWebsite
      : meta.websiteStatus === 'OUTDATED'
      ? Math.round(weights.brokenWebsite * 0.7)
      : 0;

  const ratingPoints = b.rating >= 4.5 ? weights.rating : b.rating >= 4.0 ? Math.round(weights.rating * 0.75) : Math.round(weights.rating * 0.4);
  const reviewPoints = b.reviewCount >= 100 ? weights.reviews : b.reviewCount >= 40 ? Math.round(weights.reviews * 0.7) : Math.round(weights.reviews * 0.4);
  const socialPoints = meta.hasSocial ? Math.round(weights.socialPresence * 0.4) : weights.socialPresence;
  const photoPoints = meta.hasPhotos ? Math.round(weights.photos * 0.5) : weights.photos;
  const completenessPoints = b.phone && b.address ? weights.completeness : Math.round(weights.completeness * 0.5);

  const raw = websitePoints + ratingPoints + reviewPoints + socialPoints + photoPoints + completenessPoints;
  const total = maxTotal > 0 ? Math.min(100, Math.round((raw / maxTotal) * 100)) : b.opportunityScore;

  return {
    total,
    factors: [
      {
        label: 'Website status',
        points: websitePoints,
        max: weights.noWebsite,
        note: meta.websiteStatus === 'NONE' ? 'No website found — highest priority' : `Status: ${meta.websiteStatus}`,
      },
      { label: 'Google rating', points: ratingPoints, max: weights.rating, note: `${b.rating.toFixed(1)}★ rating` },
      { label: 'Review activity', points: reviewPoints, max: weights.reviews, note: `${b.reviewCount} reviews` },
      { label: 'Social presence', points: socialPoints, max: weights.socialPresence, note: meta.hasSocial ? 'Active social links' : 'Missing social profiles' },
      { label: 'Google photos', points: photoPoints, max: weights.photos, note: meta.hasPhotos ? 'Photos available' : 'Limited photos' },
      { label: 'Profile completeness', points: completenessPoints, max: weights.completeness, note: b.phone ? 'Contact details available' : 'Missing phone' },
    ],
  };
}

const DISCOVERY_POOL = [
  { suffix: 'Royal Karahi & Grill', cat: 'Restaurants', rating: 4.8, reviews: 214, ws: 'NONE' as WebsiteStatus, social: true, photos: true, phone: '+92 300 4129801' },
  { suffix: 'Artisan Roast House', cat: 'Cafes', rating: 4.7, reviews: 138, ws: 'NONE' as WebsiteStatus, social: true, photos: false, phone: '+92 321 9045123' },
  { suffix: 'Apex Dental Studio', cat: 'Dental Clinic', rating: 4.9, reviews: 92, ws: 'OUTDATED' as WebsiteStatus, social: false, photos: true, phone: '+92 333 7710293' },
  { suffix: 'Glow Aesthetics & Spa', cat: 'Salon & Spa', rating: 4.6, reviews: 165, ws: 'BROKEN' as WebsiteStatus, social: true, photos: true, phone: '+92 345 6123980' },
  { suffix: 'IronCore Fitness Club', cat: 'Gym & Fitness', rating: 4.5, reviews: 87, ws: 'UNDER_CONSTRUCTION' as WebsiteStatus, social: false, photos: false, phone: '+92 312 8894321' },
  { suffix: 'Cornerstone Bakery', cat: 'Bakery', rating: 4.9, reviews: 310, ws: 'NONE' as WebsiteStatus, social: true, photos: true, phone: '+92 301 5521094' },
];

export const leadService = {
  listAll(): EnrichedLead[] {
    const db = getDb();
    return db.businesses.map((b) => {
      const meta: LeadMeta = db.leadMeta[b.id] ?? {
        freelancerId: 'fp-1',
        websiteStatus: b.hasWebsite ? 'WORKING' : 'NONE',
        hasSocial: true,
        hasPhotos: true,
        saved: false,
        distanceKm: 99,
        area: b.city,
      };
      const { total } = computeOpportunityScore(b, meta, db.scoringWeights);
      return { business: b, meta, computedScore: total };
    });
  },

  listForFreelancer(freelancerId: string): EnrichedLead[] {
    const db = getDb();
    return db.businesses
      .filter((b) => (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === freelancerId)
      .map((b) => {
        const meta: LeadMeta = db.leadMeta[b.id] ?? {
          freelancerId,
          websiteStatus: b.hasWebsite ? 'WORKING' : 'NONE',
          hasSocial: true,
          hasPhotos: true,
          saved: true,
        };
        const { total } = computeOpportunityScore(b, meta, db.scoringWeights);
        return { business: b, meta, computedScore: total };
      });
  },

  listSaved(freelancerId: string): EnrichedLead[] {
    return this.listForFreelancer(freelancerId).filter((l) => l.meta.saved);
  },

  getById(businessId: string): EnrichedLead | null {
    const db = getDb();
    const b = db.businesses.find((x) => x.id === businessId);
    if (!b) return null;
    const meta: LeadMeta = db.leadMeta[b.id] ?? {
      freelancerId: 'fp-1',
      websiteStatus: b.hasWebsite ? 'WORKING' : 'NONE',
      hasSocial: true,
      hasPhotos: true,
      saved: true,
    };
    return { business: b, meta, computedScore: computeOpportunityScore(b, meta, db.scoringWeights).total };
  },

  async searchBusinesses(freelancerId: string, filters: DiscoveryFilters): Promise<EnrichedLead[]> {
    return withDelay(() => {
      const db = getDb();
      const areaLabel = filters.area ? `${filters.area}, ${filters.city}` : filters.city || 'Lahore';
      const countryCode = /pak/i.test(filters.country) ? 'PK' : filters.country === 'United Kingdom' ? 'UK' : 'US';
      const generated: Business[] = [];
      const newMetas: Record<string, LeadMeta> = {};

      DISCOVERY_POOL.forEach((tpl, i) => {
        const name = `${areaLabel.split(',')[0].trim()} ${tpl.suffix}`;
        if (db.businesses.some((b) => b.name.toLowerCase() === name.toLowerCase() && (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === freelancerId)) {
          return;
        }
        const id = uid('biz');
        const hasWebsite = tpl.ws !== 'NONE';
        const b: Business = {
          id,
          name,
          category: filters.category && filters.category !== 'All' ? filters.category : tpl.cat,
          location: `${areaLabel}, ${countryCode}`,
          city: filters.city || 'Lahore',
          country: countryCode,
          status: 'FOUND',
          rating: tpl.rating,
          reviewCount: tpl.reviews,
          hasWebsite,
          existingWebsiteUrl: hasWebsite ? `https://${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example` : undefined,
          phone: tpl.phone,
          email: `hello@${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example`,
          address: `Main Boulevard, ${areaLabel}`,
          leadStream: tpl.ws === 'NONE' ? 'NO_WEBSITE' : 'WEBSITE_RESCUE',
          opportunityScore: 0,
          scoreBreakdown: {
            websiteScore: tpl.ws === 'NONE' ? 10 : 40,
            onlinePresenceScore: tpl.social ? 85 : 55,
            contactConfidence: 90,
            buyingPotential: 88,
            rationale:
              tpl.ws === 'NONE'
                ? 'Mock discovery result: strong rating & review volume with no website.'
                : `Mock discovery result: existing site detected as ${tpl.ws}.`,
            recommendedImprovements: [
              'Mobile-first bespoke website',
              'Click-to-WhatsApp enquiry / booking',
              'Structured SEO & Google Maps link',
            ],
          },
          research: {
            description: `Local ${tpl.cat.toLowerCase()} serving ${areaLabel} with strong customer engagement (mock sample data).`,
            services: ['Core Service', 'Premium Package', 'Consultation', 'WhatsApp Booking'],
            priceRange: countryCode === 'PK' ? 'PKR 1,000 – 5,000' : '$25 – $120',
            customerVibe: 'Welcoming, trusted by local customers.',
            visualPalette: ['#1E1B18', '#F6F3EE', i % 2 === 0 ? '#E07A5F' : '#C58940'],
            hours: 'Open Daily · 10:00 AM – 10:00 PM',
            topReviews: ['Great service and responsive staff. Would love to book online!'],
          },
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        const meta: LeadMeta = {
          freelancerId,
          websiteStatus: tpl.ws,
          hasSocial: tpl.social,
          hasPhotos: tpl.photos,
          saved: false,
          searchArea: areaLabel,
        };
        b.opportunityScore = computeOpportunityScore(b, meta, db.scoringWeights).total;
        generated.push(b);
        newMetas[id] = meta;
      });

      if (generated.length > 0) {
        updateDb((draft) => {
          draft.businesses.unshift(...generated);
          Object.assign(draft.leadMeta, newMetas);
        });
      }

      return this.listForFreelancer(freelancerId).filter(
        (l) => !filters.stream || l.business.leadStream === filters.stream
      );
    }, 450);
  },

  async saveSelectedLeads(businessIds: string[]): Promise<number> {
    return withDelay(() => {
      updateDb((draft) => {
        businessIds.forEach((id) => {
          if (draft.leadMeta[id]) draft.leadMeta[id].saved = true;
          const b = draft.businesses.find((x) => x.id === id);
          if (b && b.status === 'FOUND') {
            b.status = 'GATHERED';
            b.updatedAt = nowIso();
          }
        });
      });
      return businessIds.length;
    }, 200);
  },

  async updateStatus(businessId: string, status: BusinessStatus): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const b = draft.businesses.find((x) => x.id === businessId);
        if (b) {
          b.status = status;
          b.updatedAt = nowIso();
        }
        if (draft.leadMeta[businessId]) draft.leadMeta[businessId].saved = true;
      });
    }, 150);
  },

  async bulkUpdateStatus(businessIds: string[], status: BusinessStatus): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        businessIds.forEach((id) => {
          const b = draft.businesses.find((x) => x.id === id);
          if (b) {
            b.status = status;
            b.updatedAt = nowIso();
          }
        });
      });
    }, 200);
  },

  updateNotes(businessId: string, notes: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (b) {
        b.notes = notes;
        b.updatedAt = nowIso();
      }
    });
  },
};

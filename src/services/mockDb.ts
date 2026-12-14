import { useSyncExternalStore } from 'react';
import type {
  Business, AutomationRun, FollowUpItem, Invoice, ActivityEvent, PlatformSettings,
  LibraryWebsite, ReusableComponent, DesignSystem, KnowledgeItem,
  User, FreelancerProfile, CustomerProfile, Requirement, Proposal, Project, Review,
  Conversation, Message, AppNotification, Demo, Dispute, ScoringWeights, SkillCategory,
} from '../types/index.ts';
import type { PointEvent } from './pointTypes.ts';
import type { PortfolioPiece, ScoutChat } from './deskTypes.ts';
import { initialRuns, initialFollowUps, initialInvoices, initialActivities, initialSettings } from '../data/seedData.ts';
import { territoryBusinesses, territoryLeadMeta, seedPointEvents } from '../data/territoryBusinesses.ts';
import { directoryCustomers, directoryRequirements, seedChats, seedPortfolio, deskInvoices, extraPointEvents } from '../data/deskSeed.ts';
import { suggestTemplate } from '../data/demoTemplates.ts';
import { initialLibraryWebsites, initialReusableComponents, initialDesignSystems, initialKnowledgeItems } from '../data/websiteLibrarySeed.ts';
import { seedUsers, seedFreelancers, seedCustomers } from '../mocks/people.ts';
import {
  seedRequirements, seedProposals, seedProjects, seedReviews,
  seedConversations, seedMessages, seedNotifications, seedDisputes,
  seedCategories, defaultScoringWeights,
} from '../mocks/marketplace.ts';

/**
 * Single in-memory mock database for the frontend prototype.
 * Mirrored to localStorage so data survives refresh and role switching.
 * Only src/services/* should import mutation helpers from this file.
 */

export type WebsiteStatus = 'NONE' | 'WORKING' | 'BROKEN' | 'OUTDATED' | 'UNDER_CONSTRUCTION';

export interface LeadMeta {
  freelancerId: string;
  websiteStatus: WebsiteStatus;
  hasSocial: boolean;
  hasPhotos: boolean;
  saved: boolean;
  searchArea?: string;
  /** Kilometres from the F-7 Markaz scout desk. */
  distanceKm?: number;
  area?: string;
  templateId?: string;
  templateApproved?: boolean;
}

export interface DbShape {
  version: number;
  users: User[];
  freelancers: FreelancerProfile[];
  customers: CustomerProfile[];
  // Type A — freelancer external leads (existing model kept as-is)
  businesses: Business[];
  leadMeta: Record<string, LeadMeta>;
  runs: AutomationRun[];
  followUps: FollowUpItem[];
  invoices: Invoice[];
  activities: ActivityEvent[];
  settings: PlatformSettings;
  libraryWebsites: LibraryWebsite[];
  reusableComponents: ReusableComponent[];
  designSystems: DesignSystem[];
  knowledgeItems: KnowledgeItem[];
  demos: Demo[];
  // Type B — platform marketplace
  requirements: Requirement[];
  proposals: Proposal[];
  projects: Project[];
  reviews: Review[];
  conversations: Conversation[];
  messages: Message[];
  notifications: AppNotification[];
  disputes: Dispute[];
  // Admin config
  scoringWeights: ScoringWeights;
  skillCategories: SkillCategory[];
  pointEvents: PointEvent[];
  chats: ScoutChat[];
  portfolio: PortfolioPiece[];
}

export const DB_VERSION = 4;
const DB_KEY = 'gigscout.mockdb.v' + DB_VERSION;

export function createSeed(): DbShape {
  const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
  const businesses = clone(territoryBusinesses);
  const leadMeta: Record<string, LeadMeta> = clone(territoryLeadMeta);
  const demos: Demo[] = [];
  const now = new Date().toISOString();

  businesses.forEach((b) => {
    if (!leadMeta[b.id]) {
      leadMeta[b.id] = {
        freelancerId: 'fp-1',
        websiteStatus: b.hasWebsite ? 'OUTDATED' : 'NONE',
        hasSocial: true,
        hasPhotos: true,
        saved: b.status !== 'FOUND',
        searchArea: b.location,
        area: b.city,
      };
    }
    if (b.website) {
      const slug = b.website.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const v1Id = `dv-${b.id}-1`;
      const isPublished = b.status === 'DEPLOYED' || b.status === 'OUTREACH_SENT' || b.status === 'RESPONDED' || b.status === 'CONVERTED';
      demos.push({
        id: `demo-${b.id}`,
        freelancerId: 'fp-1',
        businessId: b.id,
        slug,
        status: isPublished ? 'PUBLISHED' : 'DRAFT',
        versions: [
          {
            id: v1Id,
            version: 1,
            note: 'Initial generated draft',
            createdAt: b.website.updatedAt || now,
            website: clone(b.website),
          },
        ],
        publishedVersionId: isPublished ? v1Id : undefined,
        publishedAt: isPublished ? now : undefined,
        updatedAt: b.website.updatedAt || now,
        templateId: suggestTemplate(b.category),
      });
      if (isPublished && leadMeta[b.id]) leadMeta[b.id].templateApproved = true;
      if (leadMeta[b.id]) leadMeta[b.id].templateId = suggestTemplate(b.category);
    }
  });

  return {
    version: DB_VERSION,
    users: clone(seedUsers),
    freelancers: clone(seedFreelancers),
    customers: [...clone(seedCustomers), ...clone(directoryCustomers)],
    businesses,
    leadMeta,
    runs: clone(initialRuns),
    followUps: clone(initialFollowUps),
    invoices: [...clone(initialInvoices), ...clone(deskInvoices)],
    activities: clone(initialActivities),
    settings: clone(initialSettings),
    libraryWebsites: clone(initialLibraryWebsites),
    reusableComponents: clone(initialReusableComponents),
    designSystems: clone(initialDesignSystems),
    knowledgeItems: clone(initialKnowledgeItems),
    demos,
    requirements: [...clone(seedRequirements), ...clone(directoryRequirements)],
    proposals: clone(seedProposals),
    projects: clone(seedProjects),
    reviews: clone(seedReviews),
    conversations: clone(seedConversations),
    messages: clone(seedMessages),
    notifications: clone(seedNotifications),
    disputes: clone(seedDisputes),
    scoringWeights: { ...defaultScoringWeights },
    skillCategories: clone(seedCategories),
    pointEvents: [...clone(seedPointEvents), ...clone(extraPointEvents)],
    chats: clone(seedChats),
    portfolio: clone(seedPortfolio),
  };
}

function load(): DbShape {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(DB_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as DbShape;
      if (parsed.version === DB_VERSION) return parsed;
    }
  } catch (e) {
    console.warn('[mockDb] Could not read saved data, using seed', e);
  }
  return createSeed();
}

let db: DbShape = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (e) {
    console.warn('[mockDb] Could not persist', e);
  }
}

function emit() {
  listeners.forEach((l) => l());
}

// Keep tabs in sync (e.g. customer in one tab, freelancer in another)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === DB_KEY && e.newValue) {
      try {
        db = JSON.parse(e.newValue);
        emit();
      } catch {
        /* ignore */
      }
    }
  });
}

export function getDb(): DbShape {
  return db;
}

/** Apply a mutation on a deep copy, then persist and notify subscribers. */
export function updateDb(mutator: (draft: DbShape) => void): DbShape {
  const draft: DbShape = structuredClone(db);
  mutator(draft);
  db = draft;
  persist();
  emit();
  return db;
}

export function resetDb() {
  db = createSeed();
  persist();
  emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** React hook: returns the current immutable DB snapshot. */
export function useDb(): DbShape {
  return useSyncExternalStore(subscribe, getDb, getDb);
}

export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const nowIso = () => new Date().toISOString();

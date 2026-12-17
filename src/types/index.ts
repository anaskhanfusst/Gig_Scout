// -------------------------------------------------------------
// Marketplace, Auth & Demo types (frontend prototype)
// Existing types in ../types.ts remain unchanged and are re-exported.
// -------------------------------------------------------------
export * from '../types.ts';

export type UserRole = 'FREELANCER' | 'CUSTOMER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  password: string; // mock only — never do this with a real backend
  name: string;
  avatarColor: string;
  status: UserStatus;
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  demoSlug?: string; // link to a published Gig Scout demo
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  from: string;
  to?: string;
  description: string;
}

export interface AiWebsiteBudgets {
  landingMin: number;
  landingMax: number;
  businessMin: number;
  businessMax: number;
  ecommerceMin: number;
  ecommerceMax: number;
  typicalDelivery: string;
  customInstructions?: string;
}

export interface AiChatBrief {
  projectType?: string;
  features: string[];
  budgetMentioned?: string;
  timeline?: string;
}

export interface AiChatThreadState {
  threadId: string; // 'cust:<conversationId>' | 'lead:<businessId>'
  freelancerId: string;
  enabled: boolean;
  introduced: boolean;
  status: 'IDLE' | 'THINKING' | 'ACTIVE' | 'READY_FOR_CONFIRMATION';
  unreadAiUpdates: number;
  collectedBrief: AiChatBrief;
  lastActivityAt?: string;
}

export interface FreelancerProfile {
  id: string;
  userId: string;
  username: string;
  headline: string;
  bio: string;
  skills: string[];
  yearsExperience: number;
  hourlyRate: number;
  currency: 'PKR' | 'USD';
  availability: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
  location: string;
  country: string;
  qualifications: string[];
  experience: ExperienceItem[];
  portfolio: PortfolioItem[];
  aiBudgets?: AiWebsiteBudgets;
  verified: boolean;
  rankBoost: number; // admin manual adjustment
  completedProjects: number;
  joinedAt: string;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  companyName: string;
  industry: string;
  location: string;
  phone?: string;
  about?: string;
}

export type RequirementStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

export interface Requirement {
  id: string;
  customerId: string; // CustomerProfile.id
  title: string;
  description: string;
  category: string;
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  currency: 'PKR' | 'USD';
  deadline: string;
  visibility: 'PUBLIC' | 'INVITED';
  invitedFreelancerIds: string[];
  status: RequirementStatus;
  createdAt: string;
}

export type ProposalStatus = 'SUBMITTED' | 'COUNTERED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'NOT_SELECTED';

export interface MilestoneDraft {
  title: string;
  amount: number;
  dueInDays: number;
}

export interface NegotiationEntry {
  id: string;
  by: 'CUSTOMER' | 'FREELANCER';
  price: number;
  timelineDays: number;
  note: string;
  createdAt: string;
}

export interface Proposal {
  id: string;
  requirementId: string;
  freelancerId: string; // FreelancerProfile.id
  coverLetter: string;
  price: number;
  timelineDays: number;
  milestones: MilestoneDraft[];
  status: ProposalStatus;
  negotiation: NegotiationEntry[];
  awaiting: 'CUSTOMER' | 'FREELANCER';
  createdAt: string;
  updatedAt: string;
}

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface Milestone {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: MilestoneStatus;
  note?: string;
}

export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: string;
  proposalId: string;
  requirementId: string;
  customerId: string;
  freelancerId: string;
  title: string;
  price: number;
  currency: 'PKR' | 'USD';
  milestones: Milestone[];
  status: ProjectStatus;
  startedAt: string;
  completedAt?: string;
}

export interface Review {
  id: string;
  projectId: string;
  customerId: string;
  freelancerId: string;
  rating: number;
  text: string;
  hidden: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  freelancerId: string;
  subject: string;
  contextType: 'GENERAL' | 'REQUIREMENT' | 'PROJECT';
  contextId?: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderUserId: string;
  text: string;
  createdAt: string;
  readBy: string[];
  sentByAi?: boolean;
  attachments?: import('../types.ts').ChatAttachment[];
}

export interface AppNotification {
  id: string;
  userId: string;
  text: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export type DemoStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';

export interface DemoVersion {
  id: string;
  version: number;
  note: string;
  createdAt: string;
  website: import('../types.ts').WebsiteData;
}

export interface Demo {
  id: string;
  freelancerId: string;
  businessId: string;
  slug: string;
  status: DemoStatus;
  versions: DemoVersion[];
  publishedVersionId?: string;
  publishedAt?: string;
  updatedAt: string;
}

export interface Dispute {
  id: string;
  projectId: string;
  raisedBy: UserRole;
  reason: string;
  status: 'OPEN' | 'RESOLVED';
  resolution?: string;
  createdAt: string;
}

export interface ScoringWeights {
  noWebsite: number;
  brokenWebsite: number;
  rating: number;
  reviews: number;
  socialPresence: number;
  photos: number;
  completeness: number;
}

export interface SkillCategory {
  id: string;
  name: string;
  type: 'SKILL' | 'BUSINESS_CATEGORY';
}

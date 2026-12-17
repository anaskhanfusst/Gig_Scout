export type BusinessStatus = 
  | 'FOUND'
  | 'GATHERED'
  | 'BUILT'
  | 'DEPLOYED'
  | 'OUTREACH_SENT'
  | 'RESPONDED'
  | 'CONVERTED'
  | 'CLOSED';

export type LeadStream = 'NO_WEBSITE' | 'WEBSITE_RESCUE' | 'BOOKING_ONLY';

export interface ScoreBreakdown {
  websiteScore: number;
  onlinePresenceScore: number;
  contactConfidence: number;
  buyingPotential: number;
  rationale: string;
  recommendedImprovements: string[];
}

export interface BusinessResearch {
  description: string;
  services: string[];
  priceRange?: string;
  customerVibe: string;
  visualPalette: string[];
  hours: string;
  topReviews: string[];
  brandTone?: string;
}

export interface WebsiteSection {
  id: string;
  type: 'hero' | 'about' | 'services' | 'menu' | 'reviews' | 'hours' | 'booking' | 'contact' | 'footer';
  title?: string;
  subtitle?: string;
  content?: string;
  items?: Array<{ name: string; description: string; price?: string; tag?: string }>;
  images?: string[];
  ctaText?: string;
  ctaLink?: string;
}

export interface WebsiteData {
  id: string;
  title: string;
  tagline: string;
  theme: 'minimal-modern' | 'artisan-warm' | 'sleek-luxury' | 'vibrant-fresh' | 'zen-editorial';
  slug: string;
  deployedUrl?: string;
  pages: string[];
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  sections: WebsiteSection[];
  qualityScore?: number;
  qualityAudit?: {
    score: number;
    checks: Array<{ name: string; passed: boolean; detail: string }>;
    fixesApplied: string[];
  };
  customStyles?: string;
  updatedAt: string;
}

export interface OutreachPitch {
  subject: string;
  body: string;
  previewUrl?: string;
  status: 'DRAFT' | 'APPROVED' | 'SENT';
  sentAt?: string;
}

export interface ChatAttachment {
  id: string;
  kind: 'DEMO' | 'LINK' | 'IMAGE' | 'VIDEO' | 'FILE';
  title: string;
  url: string;
  subtitle?: string;
  thumbnailUrl?: string;
  fileSize?: string;
}

export interface ConversationMessage {
  id: string;
  sender: 'owner' | 'agency' | 'ai';
  text: string;
  timestamp: string;
  intent?: string;
  attachments?: ChatAttachment[];
}

export interface ClientProfile {
  convertedAt: string;
  agreedPrice: number;
  currency: 'PKR' | 'USD' | 'GBP';
  services: string[];
  domain: string;
  hosting: string;
  paymentStatus: 'PAID' | 'PENDING' | 'OVERDUE';
  invoices: string[];
  notes?: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  location: string;
  city: string;
  country: 'PK' | 'US' | 'UK' | string;
  status: BusinessStatus;
  rating: number;
  reviewCount: number;
  hasWebsite: boolean;
  existingWebsiteUrl?: string;
  phone: string;
  email?: string;
  address: string;
  leadStream: LeadStream;
  opportunityScore: number;
  scoreBreakdown: ScoreBreakdown;
  research: BusinessResearch;
  website?: WebsiteData;
  pitch?: OutreachPitch;
  conversations?: ConversationMessage[];
  notes?: string;
  lastRepliedAt?: string;
  needsAction?: boolean;
  clientProfile?: ClientProfile;
  createdAt: string;
  updatedAt: string;
}

export interface RunStep {
  stepNumber: number;
  action: string;
  detail: string;
  timestamp: string;
  status: 'pending' | 'active' | 'done' | 'failed';
}

export interface AutomationRun {
  id: string;
  name: string;
  type: 'PIPELINE_X2' | 'DISCOVER_LEADS' | 'FOLLOWUPS' | 'WARM_LEADS' | 'CUSTOM';
  status: 'RUNNING' | 'COMPLETED' | 'PAUSED' | 'FAILED' | 'IDLE';
  targetCount: number;
  completedCount: number;
  currentBusiness?: string;
  currentStep?: string;
  steps: RunStep[];
  startedAt: string;
  finishedAt?: string;
  location: string;
  category: string;
}

export interface InboxThread {
  id: string;
  businessId: string;
  businessName: string;
  category: string;
  location: string;
  siteUrl?: string;
  snippet: string;
  status: 'NEEDS_REPLY' | 'DRAFTED' | 'REPLIED' | 'ARCHIVED';
  classification: 'INTERESTED' | 'WANTS_PRICING' | 'REQUESTS_CHANGES' | 'NOT_NOW' | 'UNSUBSCRIBE';
  lastMessageTime: string;
  messages: ConversationMessage[];
  draftReply?: string;
}

export interface FollowUpItem {
  id: string;
  businessId: string;
  businessName: string;
  industry: string;
  location: string;
  siteUrl: string;
  touchNumber: number;
  lastOutreachDaysAgo: number;
  subject: string;
  body: string;
  status: 'READY' | 'APPROVED' | 'SKIPPED' | 'SENT';
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  businessId: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: 'PKR' | 'USD' | 'GBP';
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
  notes: string;
}

export interface ActivityEvent {
  id: string;
  type: 'DISCOVERED' | 'RESEARCH_DONE' | 'WEBSITE_BUILT' | 'QUALITY_REVIEWED' | 'DEPLOYED' | 'OUTREACH_SENT' | 'REPLY_RECEIVED' | 'CLIENT_CONVERTED' | 'INVOICE_CREATED';
  businessName: string;
  description: string;
  timestamp: string;
  iconName?: string;
}

export interface PlatformSettings {
  autonomyMode: 'CONTROLLED' | 'AUTOPILOT' | 'MANUAL';
  defaultCurrency: 'PKR' | 'USD';
  defaultCountry: 'PK' | 'US' | 'UK';
  geminiModel: string;
  dailyFollowupTime: string;
  announceVoice: boolean;
  agencyName: string;
  agencyEmail: string;
  apiKeys: {
    googlePlacesConfigured: boolean;
    geminiConfigured: boolean;
    resendConfigured: boolean;
    vercelConfigured: boolean;
  };
}

export interface AgentChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  toolInvocations?: Array<{
    toolName: string;
    args: Record<string, any>;
    result?: Record<string, any>;
    status: 'running' | 'success' | 'failed';
  }>;
}

// -------------------------------------------------------------
// AI Website Knowledge Library & Template Ecosystem Types
// -------------------------------------------------------------

export type TemplateStatus = 
  | 'DRAFT'
  | 'GENERATED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'RECOMMENDED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export type WebsiteLibraryType = 
  | 'STARTER_TEMPLATE'
  | 'CLIENT_WEBSITE'
  | 'DEMO_WEBSITE'
  | 'AI_GENERATED';

export interface TemplateQualityProfile {
  overallScore: number;
  visualQuality: number;
  mobileResponsiveness: number;
  performance: number;
  accessibility: number;
  seoStructure: number;
  reusabilityScore: number;
  auditChecks: Array<{ name: string; passed: boolean; detail: string }>;
}

export interface DesignSystem {
  id: string;
  name: string;
  themeStyle: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fontPairing: {
    display: string;
    body: string;
    mono: string;
  };
  radiusScale: string;
  headerStyle: string;
  footerStyle: string;
  buttonVariant: string;
}

export interface ReusableComponent {
  id: string;
  name: string;
  category: 
    | 'Hero Banners'
    | 'Menus & Catalogs'
    | 'Booking & Reservations'
    | 'Vehicle Showcase'
    | 'Product Grids'
    | 'Pricing Tables'
    | 'Social Proof & Reviews'
    | 'Contact & WhatsApp';
  industry: string;
  componentType: string;
  description: string;
  previewSnippet: string;
  timesReused: number;
  rating: number;
  tags: string[];
}

export interface ClientFeedbackRecord {
  id: string;
  date: string;
  feedback: string;
  status: 'PENDING' | 'APPLIED' | 'REJECTED';
  proposedFix: string;
  appliedInVersion?: string;
}

export interface VersionRecord {
  version: string;
  date: string;
  changes: string;
  author: string;
}

export interface LibraryWebsite {
  id: string;
  name: string;
  businessName: string;
  industry: string;
  subcategory: string;
  type: WebsiteLibraryType;
  status: TemplateStatus;
  version: string;
  createdAt: string;
  updatedAt: string;
  thumbnailUrl: string;
  previewUrl: string;
  liveUrl?: string;
  qualityScore: number;
  qualityProfile: TemplateQualityProfile;
  designSystem: DesignSystem;
  pages: string[];
  features: string[];
  sections: WebsiteSection[];
  extractedComponents: ReusableComponent[];
  tags: string[];
  isFavorite?: boolean;
  timesUsed: number;
  clientNotes?: string;
  originalTemplateId?: string;
  revisionHistory?: VersionRecord[];
  clientFeedback?: ClientFeedbackRecord[];
}

export interface KnowledgeItem {
  id: string;
  title: string;
  category: string;
  description: string;
  insight: string;
  sourceWebsiteId: string;
  sourceWebsiteName: string;
  recommendedFor: string[];
  tags: string[];
  reusabilityScore: number;
}


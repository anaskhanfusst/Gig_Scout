import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  MessageSquare,
  FileText,
  Star,
  Phone,
  Mail,
  MapPin,
  Send,
  Copy,
  Check,
  CheckCheck,
  ExternalLink,
  Monitor,
  Smartphone,
  ArrowRight,
  Clock,
  Plus,
  BookmarkCheck,
  X,
  Image as ImageIcon,
  Bot,
  UserCheck,
  Sparkles,
  RefreshCw,
  Tag,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService, computeOpportunityScore, type EnrichedLead } from '../../services/leadService.ts';
import { demoService, demoToLibraryWebsite } from '../../services/demoService.ts';
import { outreachService } from '../../services/outreachService.ts';
import type { LibraryWebsite, WebsiteData } from '../../types/index.ts';
import { getGoogleBusinessProfile } from '../../utils/googleBusinessProfile.ts';
import { resolveIndustryBlueprint } from '../../utils/industryBlueprints.ts';
import { LiveWebsiteRenderer } from '../LiveWebsiteRenderer.tsx';
import { BrandLogo } from '../BrandLogo.tsx';
import { Avatar, Badge } from '../ui/index.tsx';

export type WorkspaceTab = 'details' | 'demo' | 'conversation';

export interface BusinessWorkspacePanelProps {
  lead: EnrichedLead;
  mode: 'discovery' | 'leads';
  defaultTab?: WorkspaceTab;
  headerExtra?: React.ReactNode;
  headerActions?: React.ReactNode;
  onClose?: () => void;
  onOpenInMyLeads?: () => void;
  onOpenFullStudio?: () => void;
}

const TEMPLATE_STYLES: Array<{ id: WebsiteData['theme']; label: string }> = [
  { id: 'zen-editorial', label: 'Zen Editorial' },
  { id: 'artisan-warm', label: 'Artisan Warm' },
  { id: 'sleek-luxury', label: 'Sleek Luxury' },
  { id: 'minimal-modern', label: 'Minimal Modern' },
  { id: 'vibrant-fresh', label: 'Vibrant Fresh' },
];

const DEMO_PROGRESS_STEPS = [
  { pct: 22, label: 'Analyzing Google Business profile & uploaded photos...' },
  { pct: 52, label: 'Designing responsive layout & warm brand palette...' },
  { pct: 80, label: 'Writing services, menu & WhatsApp enquiry sections...' },
  { pct: 100, label: 'Publishing live shareable demo link...' },
];

function buildFallbackLibraryWebsite(lead: EnrichedLead): LibraryWebsite | null {
  const w = lead.business.website;
  if (!w) return null;
  const bp = resolveIndustryBlueprint(lead.business.name, lead.business.category);
  const heroImg = w.sections?.find((s) => s.type === 'hero')?.images?.[0] || bp.heroPhoto;
  const built: LibraryWebsite & { businessContext?: any } = {
    id: w.id,
    name: w.title,
    businessName: lead.business.name,
    industry: lead.business.category,
    subcategory: lead.business.category,
    type: 'DEMO_WEBSITE',
    status: w.deployedUrl ? 'PUBLISHED' : 'DRAFT',
    version: 'v1',
    createdAt: lead.business.createdAt,
    updatedAt: w.updatedAt || lead.business.updatedAt,
    thumbnailUrl: heroImg,
    previewUrl: w.deployedUrl || `/demo/${w.slug}`,
    liveUrl: w.deployedUrl,
    qualityScore: w.qualityScore || 92,
    qualityProfile: {
      overallScore: w.qualityScore || 92,
      visualQuality: 92,
      mobileResponsiveness: 95,
      performance: 91,
      accessibility: 90,
      seoStructure: 88,
      reusabilityScore: 86,
      auditChecks: w.qualityAudit?.checks || [],
    },
    designSystem: {
      id: 'ds-' + w.slug,
      name: `${lead.business.name} System`,
      themeStyle: w.theme,
      colorPalette: {
        primary: w.primaryColor || bp.palette.primary,
        secondary: w.secondaryColor || bp.palette.secondary,
        accent: w.accentColor || bp.palette.accent,
        background: bp.palette.background,
        text: bp.palette.text,
      },
      fontPairing: { display: bp.fontDisplay, body: 'Plus Jakarta Sans', mono: 'JetBrains Mono' },
      radiusScale: 'rounded-xl',
      headerStyle: 'Sticky Clean Bar',
      footerStyle: 'Minimal Footer',
      buttonVariant: 'Rounded Pill',
    },
    pages: w.pages?.length ? w.pages : bp.pages,
    features: ['Industry-tailored layout', 'Direct WhatsApp CTA', 'Hours & location'],
    sections: w.sections,
    extractedComponents: [],
    tags: [lead.business.category, lead.business.city],
    timesUsed: 1,
    revisionHistory: [],
    businessContext: {
      phone: lead.business.phone,
      email: lead.business.email,
      address: lead.business.address,
      city: lead.business.city,
      country: lead.business.country,
      location: lead.business.location,
      rating: lead.business.rating,
      reviewCount: lead.business.reviewCount,
      hours: lead.business.research?.hours,
      description: lead.business.research?.description,
      topReviews: lead.business.research?.topReviews,
    },
  };
  return built;
}

function formatWhatsAppUrl(phone: string, text: string): string {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(text);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

function parseChannelBadge(text: string): { channelLabel: string; cleanText: string } {
  if (text.startsWith('[WhatsApp]\n')) {
    return { channelLabel: 'WhatsApp', cleanText: text.slice('[WhatsApp]\n'.length) };
  }
  const emailMatch = text.match(/^\[Email(?:\s+sent)?(?::\s*([^\]]+))?\]\s*\n?/);
  if (emailMatch) {
    return { channelLabel: 'Email', cleanText: text.slice(emailMatch[0].length) };
  }
  return { channelLabel: 'WhatsApp', cleanText: text };
}

function extractFirstUrl(text: string): string | null {
  const m = text.match(/https?:\/\/[^\s)]+|\/demo\/[a-z0-9-]+/i);
  return m ? m[0] : null;
}

const SAMPLE_CLIENT_REPLIES = [
  'Salam! Just checked the demo website link — it looks really clean! How much will it cost and how many days to go live?',
  'Hi, we liked the preview! Can you update our menu prices and add a direct WhatsApp order button?',
  'Thanks for sending this over! Looks much better than what we have now. Are you available for a quick call today?',
];

export const BusinessWorkspacePanel: React.FC<BusinessWorkspacePanelProps> = ({
  lead,
  mode,
  defaultTab,
  headerExtra,
  headerActions,
  onClose,
  onOpenInMyLeads,
  onOpenFullStudio,
}) => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fpId = session!.freelancerProfile!.id;

  const initialTab: WorkspaceTab = defaultTab || (mode === 'discovery' ? 'details' : 'details');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; caption: string } | null>(null);

  // Demo generation progress states
  const [buildingDemo, setBuildingDemo] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [buildStepLabel, setBuildStepLabel] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [aiDemoPrompt, setAiDemoPrompt] = useState('');

  // Conversation & Pitch states
  const [chatMode, setChatMode] = useState<'AI' | 'HUMAN'>('AI');
  const [channel, setChannel] = useState<'WHATSAPP' | 'EMAIL'>('WHATSAPP');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [draftingAi, setDraftingAi] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [clientReplyText, setClientReplyText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Notes state
  const [notesDraft, setNotesDraft] = useState(lead.business.notes || '');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const activeDemo = demoService.getByBusiness(lead.business.id);
  const hasDemo = Boolean(activeDemo || lead.business.website);
  const googleProfile = useMemo(
    () => getGoogleBusinessProfile(lead.business, lead.meta),
    [lead.business, lead.meta]
  );
  const breakdown = useMemo(
    () => computeOpportunityScore(lead.business, lead.meta, db.scoringWeights),
    [lead.business, lead.meta, db.scoringWeights]
  );

  const previewWebsite: LibraryWebsite | null = useMemo(() => {
    if (activeDemo) {
      const converted = demoToLibraryWebsite(activeDemo);
      if (converted) return converted;
    }
    return buildFallbackLibraryWebsite(lead);
  }, [lead, activeDemo]);

  const liveDemoUrl = useMemo(() => {
    const slug =
      activeDemo?.slug ||
      lead.business.website?.slug ||
      (lead.business.website?.deployedUrl?.startsWith('/demo/')
        ? lead.business.website.deployedUrl.replace(/^\/demo\//, '')
        : '');
    if (!slug) return '';
    return `${window.location.origin}/demo/${slug}`;
  }, [activeDemo?.slug, lead.business.website?.slug, lead.business.website?.deployedUrl]);

  const conversations = lead.business.conversations || [];
  const hasSentAnyPitch = conversations.some((c) => c.sender === 'agency' || c.sender === 'ai');

  const buildDefaultPitch = (urlOverride?: string) => {
    const sender = session?.user.name || 'Freelancer';
    const b = lead.business;
    const link = urlOverride || liveDemoUrl;
    const greeting = b.country === 'PK' ? 'Assalam-o-Alaikum' : 'Hi';
    if (link) {
      return `${greeting} ${b.name} team!\n\nI saw your ${b.rating.toFixed(1)}★ Google profile (${b.reviewCount} reviews) in ${b.city} and created a live custom website demo for your business:\n${link}\n\nTake a quick look on your phone — if you like it, I can customize it with your details and launch it on your own domain.\n\nBest regards,\n${sender}`;
    }
    return `${greeting} ${b.name} team!\n\nI found ${b.name} on Google Maps (${b.rating.toFixed(1)}★ from ${b.reviewCount} reviews) and noticed you don't have a dedicated website yet. I'd love to build a modern mobile-friendly website with direct WhatsApp enquiries for you.\n\nWould you like me to share a quick demo preview?\n\nBest regards,\n${sender}`;
  };

  // Reset per-business state when switching selected business
  useEffect(() => {
    setActiveTab(defaultTab || 'details');
    setNotesDraft(lead.business.notes || '');
    setSubject(lead.business.pitch?.subject || `Custom website demo for ${lead.business.name}`);
    setMessage(lead.business.pitch?.body || buildDefaultPitch());
    setShowReplyBox(false);
    setClientReplyText('');
    setAiDemoPrompt('');
    setChatMode('AI');
  }, [lead.business.id]);

  // Keep pitch draft updated once a liveDemoUrl becomes available and pitch hasn't been sent
  useEffect(() => {
    if (liveDemoUrl && !hasSentAnyPitch && !message.includes(liveDemoUrl)) {
      setMessage(buildDefaultPitch(liveDemoUrl));
    }
  }, [liveDemoUrl]);

  // Auto-scroll chat canvas when messages update
  useEffect(() => {
    if (activeTab === 'conversation' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeTab, conversations.length, aiTyping]);

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    toast(`${label} copied`, 'info');
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleSaveNotes = () => {
    leadService.updateNotes(lead.business.id, notesDraft);
    toast('Notes saved', 'success');
  };

  const runDemoBuildFlow = async (options?: {
    customPrompt?: string;
    theme?: WebsiteData['theme'];
    switchToDemoTab?: boolean;
  }) => {
    if (buildingDemo) return;
    setBuildingDemo(true);
    setBuildProgress(12);
    setBuildStepLabel(DEMO_PROGRESS_STEPS[0].label);

    try {
      for (let i = 0; i < DEMO_PROGRESS_STEPS.length; i++) {
        setBuildProgress(DEMO_PROGRESS_STEPS[i].pct);
        setBuildStepLabel(DEMO_PROGRESS_STEPS[i].label);
        await new Promise((r) => setTimeout(r, i === DEMO_PROGRESS_STEPS.length - 1 ? 260 : 380));
      }

      const published = await demoService.createAndPublishDemo(lead.business.id, fpId, {
        customPrompt: options?.customPrompt,
        theme: options?.theme,
      });

      const freshUrl = `${window.location.origin}/demo/${published.slug}`;
      setMessage(buildDefaultPitch(freshUrl));
      setAiDemoPrompt('');

      toast(
        options?.customPrompt || options?.theme
          ? `Demo updated & live link refreshed for ${lead.business.name}!`
          : `Demo created & ${lead.business.name} added to My Leads!`,
        'success'
      );

      if (options?.switchToDemoTab !== false) {
        setActiveTab('demo');
      }
    } catch (err: any) {
      toast(err.message || 'Could not generate demo', 'error');
    } finally {
      setBuildingDemo(false);
      setBuildProgress(0);
      setBuildStepLabel('');
    }
  };

  const handleProceedToPitch = () => {
    if (!message.trim() || (liveDemoUrl && !message.includes(liveDemoUrl))) {
      setMessage(buildDefaultPitch(liveDemoUrl));
    }
    setActiveTab('conversation');
  };

  const applyTemplate = (kind: 'DEMO_LINK' | 'NO_WEBSITE' | 'FOLLOW_UP') => {
    const sender = session?.user.name || 'Freelancer';
    const b = lead.business;
    const greeting = b.country === 'PK' ? 'Assalam-o-Alaikum' : 'Hi';
    if (kind === 'DEMO_LINK') {
      setSubject(`Live website preview for ${b.name}`);
      setMessage(buildDefaultPitch(liveDemoUrl));
    } else if (kind === 'NO_WEBSITE') {
      setSubject(`Website idea for ${b.name}`);
      setMessage(
        `${greeting},\n\nI saw ${b.name} on Google Maps (${b.rating.toFixed(1)}★ · ${b.reviewCount} reviews) and noticed there isn't a dedicated website yet.\n\nI build fast, mobile-first websites with direct WhatsApp bookings for ${b.category.toLowerCase()} businesses in ${b.city}. Would you like to see a free custom demo?\n\nBest,\n${sender}`
      );
    } else {
      setSubject(`Quick follow-up: ${b.name} demo`);
      setMessage(
        `${greeting},\n\nJust following up to see if you had a chance to view the website preview for ${b.name}${liveDemoUrl ? `:\n${liveDemoUrl}` : ''}.\n\nHappy to adjust colors, photos, or menu/services anytime!\n\nBest,\n${sender}`
      );
    }
  };

  const handleAiDraft = async () => {
    setDraftingAi(true);
    try {
      const pitch = await outreachService.draftPitch(
        lead.business.id,
        session?.user.name || 'Freelancer'
      );
      setSubject(pitch.subject);
      setMessage(pitch.body);
      toast('AI wrote a tailored pitch with your demo link', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setDraftingAi(false);
    }
  };

  const handleSendPitchOrMessage = async () => {
    const bodyText = message.trim();
    if (!bodyText) {
      toast('Please write or generate a message first', 'error');
      return;
    }
    setSendingMsg(true);
    try {
      const senderKind: 'ai' | 'agency' = chatMode === 'AI' ? 'ai' : 'agency';
      await outreachService.sendDirectMessage(
        lead.business.id,
        channel,
        subject || `Website demo for ${lead.business.name}`,
        bodyText,
        senderKind,
        fpId
      );
      toast(
        senderKind === 'ai'
          ? `AI sent pitch & demo link to ${lead.business.name} (saved in My Leads)`
          : `Message sent to ${lead.business.name}`,
        'success'
      );
      setMessage('');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleAiAutoRespond = async () => {
    setAiTyping(true);
    try {
      await outreachService.sendAiAutoReply(
        lead.business.id,
        session?.user.name || 'Freelancer',
        fpId
      );
      toast('AI replied to the business automatically', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setAiTyping(false);
    }
  };

  const handleLogClientReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientReplyText.trim()) return;
    outreachService.logClientReply(lead.business.id, clientReplyText);
    setClientReplyText('');
    setShowReplyBox(false);
    toast(`Client reply logged for ${lead.business.name}`, 'success');

    if (chatMode === 'AI') {
      setAiTyping(true);
      try {
        await outreachService.sendAiAutoReply(
          lead.business.id,
          session?.user.name || 'Freelancer',
          fpId
        );
        toast('AI Auto-Chat replied to the client automatically', 'info');
      } finally {
        setAiTyping(false);
      }
    }
  };

  const handleSimulateClientReply = async () => {
    const ownerMsgsCount = conversations.filter((c) => c.sender === 'owner').length;
    const sample = SAMPLE_CLIENT_REPLIES[ownerMsgsCount % SAMPLE_CLIENT_REPLIES.length];
    outreachService.logClientReply(lead.business.id, sample);
    toast(`${lead.business.name} replied!`, 'info');

    if (chatMode === 'AI') {
      setAiTyping(true);
      try {
        await outreachService.sendAiAutoReply(
          lead.business.id,
          session?.user.name || 'Freelancer',
          fpId
        );
        toast('AI Auto-Chat automatically responded', 'success');
      } finally {
        setAiTyping(false);
      }
    }
  };

  const currentTheme = activeDemo?.versions[activeDemo.versions.length - 1]?.website.theme || lead.business.website?.theme || 'zen-editorial';

  return (
    <div className="space-y-4">
      {/* Top Business Header Card */}
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer mb-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back to Discovered List
              </button>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-[#F4EBD9] truncate">
                {lead.business.name}
              </h2>
              {lead.business.hasWebsite && lead.meta.websiteStatus !== 'NONE' ? (
                <Badge tone="success">Has Website</Badge>
              ) : (
                <Badge tone="warning">No Website</Badge>
              )}
              {typeof lead.meta.distanceKm === 'number' && (
                <Badge tone="info">{lead.meta.distanceKm} km away</Badge>
              )}
              {mode === 'discovery' && lead.meta.saved && (
                <Badge tone="accent">
                  <BookmarkCheck className="w-3 h-3" /> In My Leads
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8C7F73]">
              <span>{lead.business.category}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#E07A5F]" />
                {lead.business.location}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#C4B5A5]">
                <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                {lead.business.rating.toFixed(1)} ({lead.business.reviewCount} reviews)
              </span>
              <span>·</span>
              <span className="font-mono font-bold text-[#E07A5F]">
                Score {lead.computedScore}/100
              </span>
            </div>
          </div>

          {/* Right-side Header Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {mode === 'discovery' && lead.meta.saved && onOpenInMyLeads && (
              <button
                type="button"
                onClick={onOpenInMyLeads}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl gs-nav-item-active text-xs font-semibold cursor-pointer"
              >
                Open in My Leads <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {headerActions}
          </div>
        </div>

        {/* Optional Deal Progress Stepper — ONLY shown in My Leads mode, NOT in Find Businesses */}
        {headerExtra}
      </div>

      {/* Main 3-Tab Workspace Card: Details & Notes | Demo & Template | Conversation & Pitch */}
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden">
        <div className="px-4 pt-3 pb-2 border-b border-[#26211C] bg-[#15120F] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'details' ? 'gs-nav-item-active' : 'gs-nav-item'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>1. Details & Notes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('demo')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'demo' ? 'gs-nav-item-active' : 'gs-nav-item'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>2. Demo & Template</span>
            {hasDemo && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === 'demo' ? 'bg-white/20 text-white' : 'bg-[#68D391]/15 text-[#68D391]'
                }`}
              >
                Live
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('conversation')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'conversation' ? 'gs-nav-item-active' : 'gs-nav-item'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>3. Conversation & Pitch</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'conversation' ? 'bg-white/20 text-white' : 'bg-[#241E19] text-[#D4A373]'
              }`}
            >
              {conversations.length}
            </span>
          </button>
        </div>

        {/* ============================================================
            TAB 1: DETAILS & NOTES (GOOGLE BUSINESS PROFILE + PHOTOS + CREATE DEMO)
           ============================================================ */}
        {activeTab === 'details' && (
          <div className="p-4 sm:p-5 space-y-5">
            {/* Google Business Uploaded Photos Gallery */}
            <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#E07A5F]" />
                  <h3 className="text-xs font-bold text-[#F4EBD9]">
                    Google Business Photos ({googleProfile.photos.length})
                  </h3>
                </div>
                <a
                  href={googleProfile.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E07A5F] hover:underline"
                >
                  Open on Google Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {googleProfile.photos.map((photo, idx) => (
                  <button
                    key={`${photo.url}-${idx}`}
                    type="button"
                    onClick={() => setLightboxUrl({ url: photo.url, caption: photo.caption })}
                    className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#2B241D] bg-[#201B16] text-left cursor-pointer focus:outline-none focus:border-[#E07A5F]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2">
                      <div className="text-[11px] font-semibold text-white truncate">
                        {photo.caption}
                      </div>
                      <div className="text-[9px] text-white/75">{photo.source} photo</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Google Business Profile Info + Reviews */}
            <div className="grid lg:grid-cols-2 gap-4">
              {/* Left: Google Overview, Services, Hours, Contact */}
              <div className="space-y-4">
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-[#F4EBD9]">Google Business Overview</h4>
                    <Badge tone="success">Open Now</Badge>
                  </div>
                  <p className="text-[#C4B5A5] leading-relaxed">{googleProfile.description}</p>

                  <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-[11px]">
                    <div className="p-2.5 rounded-lg bg-[#201B16] border border-[#2B241D]">
                      <div className="text-[#8C7F73] flex items-center gap-1 mb-0.5">
                        <Clock className="w-3 h-3 text-[#E07A5F]" /> Hours
                      </div>
                      <div className="font-semibold text-[#F4EBD9]">{googleProfile.hours}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#201B16] border border-[#2B241D]">
                      <div className="text-[#8C7F73] flex items-center gap-1 mb-0.5">
                        <Tag className="w-3 h-3 text-[#E07A5F]" /> Price Range
                      </div>
                      <div className="font-semibold text-[#F4EBD9]">{googleProfile.priceRange}</div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#8C7F73]">
                      Services & Specialties
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {googleProfile.services.map((svc) => (
                        <Badge key={svc} tone="neutral">{svc}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#8C7F73]">
                      Google Profile Highlights
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {googleProfile.highlights.map((hl) => (
                        <span
                          key={hl}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#201B16] border border-[#2B241D] text-[#C4B5A5]"
                        >
                          ✓ {hl}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-2.5 text-xs">
                  <h4 className="font-bold text-[#F4EBD9]">Contact Information</h4>
                  <div className="flex items-center justify-between gap-2 text-[#C4B5A5]">
                    <span className="inline-flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#E07A5F]" />
                      {googleProfile.phone}
                    </span>
                    {lead.business.phone && (
                      <button
                        type="button"
                        onClick={() => copyText('phone', lead.business.phone, 'Phone')}
                        className="text-[11px] text-[#E07A5F] hover:underline cursor-pointer"
                      >
                        {copiedKey === 'phone' ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[#C4B5A5]">
                    <span className="inline-flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-[#E07A5F] shrink-0" />
                      <span className="truncate">{googleProfile.email}</span>
                    </span>
                    {lead.business.email && (
                      <button
                        type="button"
                        onClick={() => copyText('email', lead.business.email!, 'Email')}
                        className="text-[11px] text-[#E07A5F] hover:underline cursor-pointer shrink-0"
                      >
                        {copiedKey === 'email' ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-start gap-2 text-[#9E9084]">
                    <MapPin className="w-3.5 h-3.5 text-[#E07A5F] shrink-0 mt-0.5" />
                    <span>{googleProfile.address}</span>
                  </div>
                </div>
              </div>

              {/* Right: Google Reviews, Opportunity Score Breakdown, Notes */}
              <div className="space-y-4">
                {/* Google Customer Reviews */}
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#F4EBD9]">
                      Google Customer Reviews
                    </h4>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E07A5F]">
                      <Star className="w-3.5 h-3.5 fill-[#D4A373] text-[#D4A373]" />
                      {lead.business.rating.toFixed(1)} ({lead.business.reviewCount})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {googleProfile.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3 rounded-lg bg-[#201B16] border border-[#2B241D] space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#F4EBD9]">{rev.author}</span>
                          <span className="text-[10px] text-[#8C7F73]">
                            {'★'.repeat(rev.rating)} · {rev.relativeTime}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#C4B5A5] leading-relaxed">
                          “{rev.text}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Opportunity Score Breakdown */}
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#F4EBD9]">Opportunity Score</h4>
                      <p className="text-[11px] text-[#8C7F73]">Why this business is a strong lead</p>
                    </div>
                    <span className="text-2xl font-bold font-mono text-[#E07A5F]">
                      {breakdown.total}/100
                    </span>
                  </div>
                  <div className="space-y-2">
                    {breakdown.factors.map((f) => (
                      <div key={f.label} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#C4B5A5]">
                            {f.label} <span className="text-[#7C7065]">· {f.note}</span>
                          </span>
                          <span className="font-mono text-[#F4EBD9]">
                            {f.points}/{f.max}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#241E19] overflow-hidden">
                          <div
                            className="h-full bg-[#E07A5F]"
                            style={{
                              width: `${f.max ? Math.min(100, (f.points / f.max) * 100) : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Freelancer Notes */}
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#F4EBD9]">My Notes</h4>
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="px-2.5 py-1 rounded-lg bg-[#E07A5F] text-white text-[11px] font-bold cursor-pointer"
                    >
                      Save Note
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    onBlur={handleSaveNotes}
                    placeholder="Add private notes about this business (owner name, vibe, custom ideas)..."
                    className="w-full p-2.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                  />
                </div>
              </div>
            </div>

            {/* Bottom CTA: Create Demo (with live progress bar) */}
            <div className="rounded-xl bg-[#14110E] border border-[#2B241D] p-4">
              {buildingDemo ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F4EBD9] inline-flex items-center gap-2">
                      <BrandLogo className="w-4 h-4 animate-pulse" />
                      {buildStepLabel || 'Creating bespoke demo website...'}
                    </span>
                    <span className="font-mono font-bold text-[#E07A5F]">{buildProgress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#241E19] overflow-hidden">
                    <div
                      className="h-full bg-[#E07A5F] transition-all duration-300 rounded-full"
                      style={{ width: `${buildProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#F4EBD9]">
                      {hasDemo ? 'Demo Website Ready!' : `Ready to build a website demo for ${lead.business.name}?`}
                    </div>
                    <p className="text-[11px] text-[#8C7F73] mt-0.5">
                      {hasDemo
                        ? 'Preview, refine with AI, or proceed straight to pitching this business.'
                        : 'Creating a demo generates a live shareable link and automatically saves this business to My Leads.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {hasDemo ? (
                      <>
                        <button
                          type="button"
                          onClick={() => runDemoBuildFlow({ switchToDemoTab: true })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#201B16] hover:bg-[#2B231D] border border-[#332A22] text-xs font-semibold text-[#C4B5A5] cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Rebuild Demo
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('demo')}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer"
                        >
                          <Globe className="w-4 h-4" /> Open Demo & Template
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => runDemoBuildFlow({ switchToDemoTab: true })}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer"
                      >
                        <BrandLogo className="w-4 h-4" tone="light" />
                        Create Demo
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 2: DEMO & TEMPLATE (PREVIEW, AI REFINEMENT, DEMO LINK, PROCEED TO PITCH)
           ============================================================ */}
        {activeTab === 'demo' && (
          <div className="p-4 sm:p-5 space-y-4">
            {buildingDemo && (
              <div className="rounded-xl bg-[#14110E] border border-[#E07A5F]/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#F4EBD9] inline-flex items-center gap-2">
                    <BrandLogo className="w-4 h-4 animate-pulse" />
                    {buildStepLabel || 'Building demo website...'}
                  </span>
                  <span className="font-mono font-bold text-[#E07A5F]">{buildProgress}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#241E19] overflow-hidden">
                  <div
                    className="h-full bg-[#E07A5F] transition-all duration-300 rounded-full"
                    style={{ width: `${buildProgress}%` }}
                  />
                </div>
              </div>
            )}

            {previewWebsite ? (
              <>
                {/* Live Demo Link & Viewport Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-[#14110E] border border-[#26211C]">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#12100E] border border-[#2B241D]">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('desktop')}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                          previewDevice === 'desktop'
                            ? 'gs-nav-item-active font-bold'
                            : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                        }`}
                      >
                        <Monitor className="w-3.5 h-3.5" /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('mobile')}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                          previewDevice === 'mobile'
                            ? 'gs-nav-item-active font-bold'
                            : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" /> Mobile
                      </button>
                    </div>

                    {liveDemoUrl && (
                      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#201B16] border border-[#2B241D] text-[11px] font-mono text-[#C4B5A5] max-w-[300px]">
                        <Globe className="w-3 h-3 text-[#E07A5F] shrink-0" />
                        <span className="truncate">{liveDemoUrl}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {liveDemoUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() => copyText('demo-link', liveDemoUrl, 'Demo link')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#201B16] hover:bg-[#2B231D] border border-[#332A22] text-xs text-[#C4B5A5] cursor-pointer"
                        >
                          {copiedKey === 'demo-link' ? (
                            <Check className="w-3.5 h-3.5 text-[#68D391]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#E07A5F]" />
                          )}
                          Copy Demo Link
                        </button>
                        <a
                          href={liveDemoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#68D391]/15 border border-[#68D391]/35 text-xs text-[#68D391] font-semibold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open Live
                        </a>
                      </>
                    )}
                    {onOpenFullStudio && (
                      <button
                        type="button"
                        onClick={onOpenFullStudio}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241E19] hover:bg-[#332A22] border border-[#3D3328] text-xs text-[#F4EBD9] font-medium cursor-pointer"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#E07A5F]" /> Full Studio
                      </button>
                    )}
                  </div>
                </div>

                {/* AI Demo Builder / Template Switcher Bar */}
                <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#C4B5A5] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#E07A5F]" />
                      Template Style & AI Demo Customization
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {TEMPLATE_STYLES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          disabled={buildingDemo}
                          onClick={() => runDemoBuildFlow({ theme: tpl.id, switchToDemoTab: true })}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                            currentTheme === tpl.id
                              ? 'gs-nav-item-active font-semibold'
                              : 'gs-nav-item'
                          }`}
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!aiDemoPrompt.trim()) return;
                      runDemoBuildFlow({ customPrompt: aiDemoPrompt.trim(), switchToDemoTab: true });
                    }}
                    className="flex flex-wrap sm:flex-nowrap gap-2"
                  >
                    <input
                      type="text"
                      value={aiDemoPrompt}
                      onChange={(e) => setAiDemoPrompt(e.target.value)}
                      placeholder={`Tell AI how to customize ${lead.business.name}'s demo (e.g. "Add online reservation hero & highlight bestsellers")...`}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                    />
                    <button
                      type="submit"
                      disabled={buildingDemo || !aiDemoPrompt.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <BrandLogo className="w-3.5 h-3.5" tone="light" />
                      Update Demo with AI
                    </button>
                  </form>
                </div>

                {/* Live Embedded Website Preview */}
                <div className="rounded-xl bg-[#0D0B09] border border-[#2B241D] p-3 flex justify-center overflow-auto max-h-[540px]">
                  <div
                    data-gs-preserve-theme="true"
                    className={`bg-white text-[#1A1A1A] rounded-xl overflow-hidden shadow-2xl border border-[#2B241D] transition-all ${
                      previewDevice === 'mobile' ? 'w-[375px]' : 'w-full'
                    }`}
                  >
                    <LiveWebsiteRenderer website={previewWebsite} deviceMode={previewDevice} />
                  </div>
                </div>

                {/* Bottom CTA: Proceed to Pitch */}
                <div className="rounded-xl bg-[#14110E] border border-[#2B241D] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#F4EBD9]">
                      Demo link is ready to share!
                    </div>
                    <p className="text-[11px] text-[#8C7F73] mt-0.5">
                      Proceed to Conversation & Pitch to send this demo link and let AI or you chat with {lead.business.name}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleProceedToPitch}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Proceed to Pitch
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#201B16] border border-[#332A22] flex items-center justify-center mx-auto">
                  <Globe className="w-5 h-5 text-[#E07A5F]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#F4EBD9]">
                    No Demo Created Yet for {lead.business.name}
                  </h3>
                  <p className="text-xs text-[#8C7F73] max-w-md mx-auto">
                    Click <strong>Create Demo</strong> to build a custom website preview using their Google photos & details, generate a shareable link, and save this business to My Leads.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={buildingDemo}
                    onClick={() => runDemoBuildFlow({ switchToDemoTab: true })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    <BrandLogo className="w-4 h-4" tone="light" />
                    {buildingDemo ? 'Creating Demo...' : 'Create Demo Now'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 3: CONVERSATION & PITCH (WHATSAPP-STYLE TWO-SIDED CHAT + AI AUTO-CHAT / TAKEOVER)
           ============================================================ */}
        {activeTab === 'conversation' && (
          <div className="p-4 sm:p-5 space-y-4">
            {/* AI Auto-Chat vs Human Takeover Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2B241D] bg-[#14110E] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    chatMode === 'AI'
                      ? 'bg-[#E07A5F]/20 text-[#E07A5F]'
                      : 'bg-[#68D391]/15 text-[#68D391]'
                  }`}
                >
                  {chatMode === 'AI' ? <Bot className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#F4EBD9]">
                      {chatMode === 'AI' ? 'AI Auto-Chat: ON' : 'Manual Mode (You Took Over)'}
                    </span>
                    <Badge tone={chatMode === 'AI' ? 'accent' : 'success'}>
                      {chatMode === 'AI' ? 'AI Replying' : 'Human Control'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[#8C7F73]">
                    {chatMode === 'AI'
                      ? 'AI handles outreach & automatically responds to incoming business replies. Take over anytime.'
                      : 'AI auto-replies are paused. You are chatting directly with the business owner.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = chatMode === 'AI' ? 'HUMAN' : 'AI';
                    setChatMode(next);
                    toast(
                      next === 'HUMAN'
                        ? 'You took over the chat — AI paused'
                        : 'AI Auto-Chat resumed for this conversation',
                      'info'
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                    chatMode === 'AI'
                      ? 'bg-[#E07A5F] hover:bg-[#D46B50] text-white'
                      : 'gs-nav-item-active'
                  }`}
                >
                  {chatMode === 'AI' ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" /> Take Over Chat
                    </>
                  ) : (
                    <>
                      <Bot className="w-3.5 h-3.5" /> Hand Back to AI
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* WhatsApp-Style Chat Window */}
            <div className="rounded-2xl border border-[#2B241D] overflow-hidden bg-[#14110E]">
              {/* Chat Header */}
              <div className="px-4 py-2.5 border-b border-[#26211C] bg-[#181512] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Avatar name={lead.business.name} size="sm" />
                  <div>
                    <div className="text-xs font-bold text-[#F4EBD9]">{lead.business.name}</div>
                    <div className="text-[10px] text-[#8C7F73]">
                      {lead.business.phone || lead.business.location} · WhatsApp & Pitch History
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSimulateClientReply}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201B16] hover:bg-[#2B231D] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                    title="Simulate an incoming reply from this business"
                  >
                    <MessageSquare className="w-3 h-3 text-[#E07A5F]" /> Simulate Client Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReplyBox((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201B16] hover:bg-[#2B231D] border border-[#332A22] text-[11px] text-[#D4A373] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Log Real Reply
                  </button>
                </div>
              </div>

              {/* Log Client Reply Inline Drawer */}
              {showReplyBox && (
                <form
                  onSubmit={handleLogClientReply}
                  className="p-3 border-b border-[#26211C] bg-[#181512] space-y-2"
                >
                  <label className="block text-[11px] text-[#C4B5A5]">
                    Paste or type what <strong>{lead.business.name}</strong> replied on WhatsApp / Email
                    {chatMode === 'AI' ? ' (AI Auto-Chat will reply automatically)' : ''}:
                  </label>
                  <textarea
                    rows={2}
                    value={clientReplyText}
                    onChange={(e) => setClientReplyText(e.target.value)}
                    placeholder="e.g. Thanks! We loved the demo link — how much does it cost?"
                    className="w-full p-2.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReplyBox(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#201B16] text-xs text-[#9E9084] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
                    >
                      Save Client Reply
                    </button>
                  </div>
                </form>
              )}

              {/* WhatsApp-Style Conversation Thread */}
              <div
                ref={chatScrollRef}
                className="p-4 space-y-3 min-h-[240px] max-h-[360px] overflow-y-auto bg-[#12100E]"
              >
                {conversations.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <MessageSquare className="w-7 h-7 text-[#8C7F73] mx-auto opacity-60" />
                    <div className="text-xs font-semibold text-[#C4B5A5]">
                      No conversation started yet
                    </div>
                    <p className="text-[11px] text-[#7C7065] max-w-sm mx-auto">
                      Send your initial pitch & demo link below. Every outgoing message (AI or yours) appears on the right, and all client replies appear on the left.
                    </p>
                  </div>
                ) : (
                  conversations.map((c) => {
                    const isOutgoing = c.sender === 'agency' || c.sender === 'ai';
                    const isAi = c.sender === 'ai';
                    const { channelLabel, cleanText } = parseChannelBadge(c.text);
                    const attachedUrl = extractFirstUrl(cleanText);

                    return (
                      <div
                        key={c.id}
                        className={`flex items-end gap-2 ${isOutgoing ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isOutgoing && (
                          <Avatar name={lead.business.name} size="sm" />
                        )}

                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                            isOutgoing
                              ? isAi
                                ? 'bg-[#2A2018] border-[#E07A5F]/40 text-[#F4EBD9] rounded-br-sm'
                                : 'bg-[#201B16] border-[#3D3328] text-[#F4EBD9] rounded-br-sm'
                              : 'bg-[#181512] border-[#2B241D] text-[#E5D7C3] rounded-bl-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-1">
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold">
                              {isOutgoing ? (
                                isAi ? (
                                  <>
                                    <Bot className="w-3 h-3 text-[#E07A5F]" />
                                    <span className="text-[#E07A5F]">AI Assistant</span>
                                  </>
                                ) : (
                                  <span className="text-[#D4A373]">You (Freelancer)</span>
                                )
                              ) : (
                                <span className="text-[#C4B5A5]">{lead.business.name}</span>
                              )}
                              <span className="text-[#7C7065] font-normal">· {channelLabel}</span>
                            </span>
                          </div>

                          <div className="whitespace-pre-wrap break-words">{cleanText}</div>

                          {attachedUrl && (
                            <a
                              href={attachedUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#14110E] border border-[#E07A5F]/35 text-[11px] text-[#E07A5F] hover:underline"
                            >
                              <span className="inline-flex items-center gap-1.5 truncate font-mono">
                                <Globe className="w-3 h-3 shrink-0" />
                                <span className="truncate">{attachedUrl}</span>
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          )}

                          <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#8C7F73]">
                            <span>
                              {new Date(c.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isOutgoing && <CheckCheck className="w-3.5 h-3.5 text-[#E07A5F]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {aiTyping && (
                  <div className="flex justify-end">
                    <div className="px-3.5 py-2 rounded-2xl rounded-br-sm bg-[#2A2018] border border-[#E07A5F]/40 text-xs text-[#C4B5A5] inline-flex items-center gap-2">
                      <Bot className="w-3.5 h-3.5 text-[#E07A5F] animate-pulse" />
                      <span>AI Assistant is typing a reply...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pitch & Message Composer */}
            <div className="rounded-xl bg-[#14110E] border border-[#2B241D] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Channel Switcher */}
                <div className="inline-flex rounded-lg bg-[#100E0C] border border-[#2B241D] p-0.5">
                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP')}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      channel === 'WHATSAPP'
                        ? 'gs-nav-item-active'
                        : 'text-[#9E9084] hover:text-[#F4EBD9]'
                    }`}
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('EMAIL')}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      channel === 'EMAIL'
                        ? 'gs-nav-item-active'
                        : 'text-[#9E9084] hover:text-[#F4EBD9]'
                    }`}
                  >
                    Email
                  </button>
                </div>

                {/* Quick Templates + AI Write */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyTemplate('DEMO_LINK')}
                    className="px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                  >
                    Demo Link Pitch
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('NO_WEBSITE')}
                    className="px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                  >
                    No Website Pitch
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('FOLLOW_UP')}
                    className="px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                  >
                    Follow-up
                  </button>
                  <button
                    type="button"
                    disabled={draftingAi}
                    onClick={handleAiDraft}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#261E18] hover:bg-[#33271F] border border-[#E07A5F]/40 text-[11px] text-[#F4EBD9] font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <BrandLogo className="w-3.5 h-3.5" />
                    {draftingAi ? 'Writing...' : 'AI Write Pitch'}
                  </button>
                </div>
              </div>

              {channel === 'EMAIL' && (
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Email subject..."
                  className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                />
              )}

              {/* Show composer whenever human took over OR initial pitch hasn't been sent yet */}
              {chatMode === 'HUMAN' || !hasSentAnyPitch ? (
                <>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      channel === 'WHATSAPP'
                        ? `Write a WhatsApp message to ${lead.business.name}...`
                        : `Write an email pitch to ${lead.business.name}...`
                    }
                    className="w-full p-3 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] leading-relaxed focus:outline-none focus:border-[#E07A5F]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!message.trim()}
                        onClick={() => copyText('msg', message, 'Message')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#201B16] hover:bg-[#29221C] border border-[#332A22] text-xs text-[#C4B5A5] cursor-pointer disabled:opacity-40"
                      >
                        {copiedKey === 'msg' ? <Check className="w-3.5 h-3.5 text-[#68D391]" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          outreachService.scheduleFollowUp(
                            lead.business.id,
                            3,
                            subject || `Following up: ${lead.business.name}`,
                            message || `Hi, just checking if you saw the demo for ${lead.business.name}.`
                          );
                          toast('3-day follow-up reminder added to Inbox', 'success');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#201B16] hover:bg-[#29221C] border border-[#332A22] text-xs text-[#C4B5A5] cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-[#D4A373]" /> Follow-up (3d)
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {channel === 'WHATSAPP' && (
                        <a
                          href={formatWhatsAppUrl(lead.business.phone, message)}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#68D391]/15 hover:bg-[#68D391]/25 border border-[#68D391]/40 text-[#68D391] text-xs font-semibold ${
                            !message.trim() ? 'pointer-events-none opacity-40' : ''
                          }`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={sendingMsg || !message.trim()}
                        onClick={handleSendPitchOrMessage}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sendingMsg
                          ? 'Sending...'
                          : !hasSentAnyPitch
                          ? 'Send Pitch & Demo Link'
                          : 'Send Message'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-[#181512] border border-[#2B241D]">
                  <p className="text-xs text-[#C4B5A5]">
                    AI is actively handling this WhatsApp thread. Incoming replies will get an automatic AI reply, or you can click <strong>Take Over Chat</strong> to type yourself.
                  </p>
                  <button
                    type="button"
                    disabled={aiTyping}
                    onClick={handleAiAutoRespond}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    {aiTyping ? 'AI Replying...' : 'Let AI Send Follow-up'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden gs-surface-solid shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--gs-divider)]">
              <span className="text-xs font-bold text-[var(--gs-text-heading)]">
                {lead.business.name} — {lightboxUrl.caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="p-1 text-[var(--gs-text-muted)] hover:text-[var(--gs-text-heading)] cursor-pointer"
                aria-label="Close photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxUrl.url}
              alt={lightboxUrl.caption}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};

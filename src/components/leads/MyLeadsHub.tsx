import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Search,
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
  ExternalLink,
  Monitor,
  Smartphone,
  Trash2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  BookmarkCheck,
  Eye,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService, computeOpportunityScore, type EnrichedLead } from '../../services/leadService.ts';
import { demoService, demoToLibraryWebsite } from '../../services/demoService.ts';
import { outreachService } from '../../services/outreachService.ts';
import type { BusinessStatus, LibraryWebsite } from '../../types/index.ts';
import { LiveWebsiteRenderer } from '../LiveWebsiteRenderer.tsx';
import { BrandLogo } from '../BrandLogo.tsx';
import { Badge, EmptyState } from '../ui/index.tsx';

type SimpleStageKey = 'NEW' | 'DEMO' | 'CONTACTED' | 'REPLIED' | 'CONVERTED' | 'CLOSED';
type InnerTab = 'demo' | 'conversation' | 'details';

interface StageDef {
  key: SimpleStageKey;
  label: string;
  shortLabel: string;
  targetStatus: BusinessStatus;
  tone: 'neutral' | 'info' | 'warning' | 'accent' | 'success' | 'danger';
  description: string;
}

const PROGRESS_STAGES: StageDef[] = [
  { key: 'NEW', label: 'New Lead', shortLabel: 'New', targetStatus: 'GATHERED', tone: 'neutral', description: 'Saved to your shortlist' },
  { key: 'DEMO', label: 'Demo Ready', shortLabel: 'Demo', targetStatus: 'BUILT', tone: 'info', description: 'Demo website created' },
  { key: 'CONTACTED', label: 'Contacted', shortLabel: 'Contacted', targetStatus: 'OUTREACH_SENT', tone: 'warning', description: 'Pitch sent to business' },
  { key: 'REPLIED', label: 'Replied', shortLabel: 'Replied', targetStatus: 'RESPONDED', tone: 'accent', description: 'Client responded' },
  { key: 'CONVERTED', label: 'Converted', shortLabel: 'Won', targetStatus: 'CONVERTED', tone: 'success', description: 'Paying client won!' },
];

function getSimpleStage(status: BusinessStatus, hasDemo: boolean): StageDef {
  if (status === 'CLOSED') {
    return {
      key: 'CLOSED',
      label: 'Not Interested',
      shortLabel: 'Closed',
      targetStatus: 'CLOSED',
      tone: 'danger',
      description: 'Marked as not interested',
    };
  }
  if (status === 'CONVERTED') return PROGRESS_STAGES[4];
  if (status === 'RESPONDED') return PROGRESS_STAGES[3];
  if (status === 'OUTREACH_SENT') return PROGRESS_STAGES[2];
  if (status === 'BUILT' || status === 'DEPLOYED' || hasDemo) return PROGRESS_STAGES[1];
  return PROGRESS_STAGES[0];
}

function getNextStage(current: SimpleStageKey): StageDef | null {
  const idx = PROGRESS_STAGES.findIndex((s) => s.key === current);
  if (idx === -1 || idx >= PROGRESS_STAGES.length - 1) return null;
  return PROGRESS_STAGES[idx + 1];
}

function buildFallbackLibraryWebsite(lead: EnrichedLead): LibraryWebsite | null {
  const w = lead.business.website;
  if (!w) return null;
  return {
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
    thumbnailUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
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
        primary: w.primaryColor,
        secondary: w.secondaryColor,
        accent: w.accentColor,
        background: w.secondaryColor,
        text: w.primaryColor,
      },
      fontPairing: { display: 'Playfair Display', body: 'Plus Jakarta Sans', mono: 'JetBrains Mono' },
      radiusScale: 'rounded-xl',
      headerStyle: 'Sticky Clean Bar',
      footerStyle: 'Minimal Footer',
      buttonVariant: 'Rounded Pill',
    },
    pages: w.pages,
    features: ['Mobile-first layout', 'Direct WhatsApp CTA', 'Hours & location'],
    sections: w.sections,
    extractedComponents: [],
    tags: [lead.business.category, lead.business.city],
    timesUsed: 1,
    revisionHistory: [],
  };
}

function formatWhatsAppUrl(phone: string, text: string): string {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(text);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export const MyLeadsHub: React.FC = () => {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fpId = session!.freelancerProfile!.id;

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | SimpleStageKey>('ALL');
  const [innerTab, setInnerTab] = useState<InnerTab>('conversation');
  const [chatMode, setChatMode] = useState<'AI' | 'HUMAN'>('AI');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Demo generation / publishing states
  const [buildingDemo, setBuildingDemo] = useState(false);
  const [publishingDemo, setPublishingDemo] = useState(false);

  // Conversation / Outreach states
  const [channel, setChannel] = useState<'WHATSAPP' | 'EMAIL'>('WHATSAPP');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [draftingAi, setDraftingAi] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [clientReplyText, setClientReplyText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Notes state
  const [notesDraft, setNotesDraft] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const savedLeads = leadService.listSaved(fpId);

  const enrichedWithStage = useMemo(() => {
    return savedLeads.map((lead) => {
      const demo = demoService.getByBusiness(lead.business.id);
      const hasDemo = Boolean(demo || lead.business.website);
      const stage = getSimpleStage(lead.business.status, hasDemo);
      const msgCount = (lead.business.conversations || []).length;
      return { lead, demo, hasDemo, stage, msgCount };
    });
  }, [savedLeads, db.demos]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: enrichedWithStage.length,
      NEW: 0,
      DEMO: 0,
      CONTACTED: 0,
      REPLIED: 0,
      CONVERTED: 0,
      CLOSED: 0,
    };
    enrichedWithStage.forEach((x) => {
      counts[x.stage.key] = (counts[x.stage.key] || 0) + 1;
    });
    return counts;
  }, [enrichedWithStage]);

  const filteredList = useMemo(() => {
    return enrichedWithStage.filter(({ lead, stage }) => {
      if (stageFilter !== 'ALL' && stage.key !== stageFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        lead.business.name.toLowerCase().includes(q) ||
        lead.business.city.toLowerCase().includes(q) ||
        lead.business.category.toLowerCase().includes(q)
      );
    });
  }, [enrichedWithStage, stageFilter, search]);

  const activeEntry = leadId
    ? enrichedWithStage.find((x) => x.lead.business.id === leadId) || null
    : null;

  const activeLead = activeEntry?.lead || null;
  const activeDemo = activeEntry?.demo || null;
  const activeStage = activeEntry?.stage || PROGRESS_STAGES[0];
  const activeHasDemo = activeEntry?.hasDemo || false;

  const previewWebsite: LibraryWebsite | null = useMemo(() => {
    if (!activeLead) return null;
    if (activeDemo) {
      const converted = demoToLibraryWebsite(activeDemo);
      if (converted) return converted;
    }
    return buildFallbackLibraryWebsite(activeLead);
  }, [activeLead, activeDemo]);

  const liveDemoUrl = activeDemo?.status === 'PUBLISHED'
    ? `${window.location.origin}/demo/${activeDemo.slug}`
    : activeLead?.business.website?.deployedUrl
    ? activeLead.business.website.deployedUrl.startsWith('http')
      ? activeLead.business.website.deployedUrl
      : `${window.location.origin}${activeLead.business.website.deployedUrl}`
    : '';

  // Sync draft composer & notes when switching active business
  useEffect(() => {
    if (!activeLead) return;
    setSubject(activeLead.business.pitch?.subject || `Website idea for ${activeLead.business.name}`);
    setMessage(activeLead.business.pitch?.body || '');
    setNotesDraft(activeLead.business.notes || '');
    setShowReplyBox(false);
    setClientReplyText('');
    setChatMode('AI');
    setInnerTab('conversation');
  }, [activeLead?.business.id]);

  // Auto-scroll conversation when new messages arrive
  useEffect(() => {
    if (innerTab === 'conversation' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeLead?.business.conversations?.length, innerTab]);

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    toast(`${label} copied!`, 'success');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleStageChange = async (status: BusinessStatus, label: string) => {
    if (!activeLead) return;
    await leadService.updateStatus(activeLead.business.id, status);
    if (status === 'CONVERTED') {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      toast(`Congratulations! ${activeLead.business.name} marked as Converted!`, 'success');
    } else {
      toast(`Updated progress to "${label}"`, 'success');
    }
  };

  const handleCreateDemoHere = async () => {
    if (!activeLead) return;
    setBuildingDemo(true);
    try {
      await demoService.generateDraft(activeLead.business.id, fpId);
      toast(`Demo website generated for ${activeLead.business.name}!`, 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setBuildingDemo(false);
    }
  };

  const handlePublishDemoHere = async () => {
    if (!activeLead) return;
    setPublishingDemo(true);
    try {
      let demo = activeDemo;
      if (!demo) {
        demo = await demoService.generateDraft(activeLead.business.id, fpId);
      }
      const slug = demo.slug || activeLead.business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const published = await demoService.publish(demo.id, slug);
      toast(`Demo published live at /demo/${published.slug}`, 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setPublishingDemo(false);
    }
  };

  const applyTemplate = (kind: 'NO_WEBSITE' | 'DEMO_LINK' | 'FOLLOW_UP') => {
    if (!activeLead) return;
    const b = activeLead.business;
    const sender = session?.user.name || 'Freelancer';
    const linkText = liveDemoUrl || '(Publish demo to include live link)';

    if (kind === 'NO_WEBSITE') {
      setSubject(`Modern website for ${b.name}`);
      setMessage(
        `Assalam-o-Alaikum ${b.name} team,\n\nI saw your great reviews on Google (${b.rating.toFixed(1)}★ from ${b.reviewCount} reviews) in ${b.city} and noticed you don't have a website yet.\n\nI'd love to build a clean, mobile-friendly website with WhatsApp booking so local customers can easily find your services and contact you.\n\nWould you like to see a quick free demo?\n\nBest,\n${sender}`
      );
    } else if (kind === 'DEMO_LINK') {
      setSubject(`Free website demo ready for ${b.name}`);
      setMessage(
        `Assalam-o-Alaikum ${b.name} team,\n\nI built a free custom website preview for ${b.name} based on your services and customer reviews:\n${linkText}\n\nLet me know what you think — if you like it, I can customize it and launch it on your own domain within a few days.\n\nBest,\n${sender}`
      );
    } else {
      setSubject(`Quick follow-up: ${b.name} website preview`);
      setMessage(
        `Hi ${b.name} team,\n\nJust checking in to see if you had a chance to view the website demo I shared earlier${liveDemoUrl ? `:\n${liveDemoUrl}` : '.'}\n\nHappy to make any changes you'd like!\n\nBest,\n${sender}`
      );
    }
  };

  const handleAiDraft = async () => {
    if (!activeLead) return;
    setDraftingAi(true);
    try {
      const p = await outreachService.draftPitch(activeLead.business.id, session!.user.name);
      setSubject(p.subject);
      setMessage(p.body);
      toast('AI personalized pitch ready!', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setDraftingAi(false);
    }
  };

  const handleSendMessage = async () => {
    if (!activeLead || !message.trim()) return;
    setSendingMsg(true);
    try {
      await outreachService.sendDirectMessage(activeLead.business.id, channel, subject, message);
      setMessage('');
      toast(
        channel === 'WHATSAPP'
          ? 'WhatsApp message logged & lead marked Contacted!'
          : 'Email pitch logged & lead marked Contacted!',
        'success'
      );
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleLogClientReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || !clientReplyText.trim()) return;
    outreachService.logClientReply(activeLead.business.id, clientReplyText);
    setClientReplyText('');
    setShowReplyBox(false);
    toast('Client reply recorded & stage updated to Replied!', 'success');
  };

  const handleRemoveLead = (bizId: string, name: string) => {
    leadService.unsaveLead(bizId);
    toast(`Removed "${name}" from My Leads`, 'info');
    if (leadId === bizId) {
      navigate('/f/leads');
    }
  };

  const handleSaveNotes = () => {
    if (!activeLead) return;
    leadService.updateNotes(activeLead.business.id, notesDraft);
    toast('Notes saved', 'success');
  };

  const breakdown = activeLead
    ? computeOpportunityScore(activeLead.business, activeLead.meta, db.scoringWeights)
    : null;

  const nextStage = getNextStage(activeStage.key);

  if (savedLeads.length === 0) {
    return (
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <EmptyState
          icon={<BookmarkCheck className="w-6 h-6" />}
          title="Your My Leads hub is empty"
          description="Find businesses in Find Businesses and build a Demo (or save them) — they will automatically appear here with their Demo preview, Conversation, and Progress tracker."
          action={
            <button
              onClick={() => navigate('/f/discover')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer"
            >
              <Compass className="w-4 h-4" /> Go to Find Businesses
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 pb-24 max-w-[1500px] mx-auto space-y-4">
      {/* Top Stage Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'ALL' as const, label: 'All Leads' },
            ...PROGRESS_STAGES.map((s) => ({ key: s.key, label: s.label })),
            { key: 'CLOSED' as const, label: 'Not Interested' },
          ].map((pill) => {
            const count = stageCounts[pill.key] || 0;
            const active = stageFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStageFilter(pill.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                  active
                    ? 'gs-nav-item-active border-transparent font-bold'
                    : 'gs-nav-item border-[var(--gs-border)]'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-[var(--gs-surface-solid)] text-[var(--gs-text-secondary)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate('/f/discover')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-xs text-[#E07A5F] font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Find More Businesses
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search business name or city..."
          className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] focus:border-[#E07A5F] focus:outline-none text-xs text-[#F4EBD9] placeholder-[#7C7065]"
        />
      </div>

      {!leadId && (
        filteredList.length === 0 ? (
          <div className="rounded-2xl border border-[#2B241D] bg-[#181512] p-8 text-center text-xs text-[#8C7F73]">
            No businesses match this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredList.map(({ lead, stage, hasDemo, msgCount }) => {
              const hasSite = lead.business.hasWebsite && lead.meta.websiteStatus !== 'NONE';
              return (
                <button
                  key={lead.business.id}
                  type="button"
                  onClick={() => navigate(`/f/leads/${lead.business.id}`)}
                  className="text-left rounded-2xl bg-[#181512] border border-[#2B241D] hover:border-[#E07A5F]/50 p-4 space-y-3 cursor-pointer min-w-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#F4EBD9]">{lead.business.name}</div>
                      <div className="text-[12px] text-[#8C7F73] mt-0.5">
                        {lead.business.category} · {lead.business.city}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#E07A5F] shrink-0">{lead.computedScore}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={stage.tone}>{stage.label}</Badge>
                    <Badge tone={hasSite ? 'success' : 'warning'}>{hasSite ? 'Has Website' : 'No Website'}</Badge>
                    {hasDemo && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#68D391]">
                        <Globe className="w-2.5 h-2.5" /> Demo
                      </span>
                    )}
                    {msgCount > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#D4A373]">
                        <MessageSquare className="w-2.5 h-2.5" /> {msgCount}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#26211C] text-[11px] text-[#C4B5A5]">
                    <span>Stage: {stage.description}</span>
                    <span className="inline-flex items-center gap-1 text-[#E07A5F] font-semibold shrink-0 whitespace-nowrap">
                      Open <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )
      )}

      {leadId && !activeLead && (
        <div className="rounded-2xl border border-[#2B241D] bg-[#181512] p-8 text-center space-y-3">
          <p className="text-sm text-[#C4B5A5]">This lead is not on your shortlist.</p>
          <button type="button" onClick={() => navigate('/f/leads')} className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Back to leads</button>
        </div>
      )}

      {leadId && activeLead && (
          <div className="space-y-4 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/f/leads')}
              className="text-xs text-[#E07A5F] hover:text-[#F4EBD9] cursor-pointer"
            >
              ← All leads
            </button>
            {/* Business Header + Visual Progress Tracker */}
            <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#F4EBD9] font-serif">
                      {activeLead.business.name}
                    </h2>
                    <Badge tone={activeStage.tone}>{activeStage.label}</Badge>
                    {activeLead.business.hasWebsite && activeLead.meta.websiteStatus !== 'NONE' ? (
                      <Badge tone="success">Has Website</Badge>
                    ) : (
                      <Badge tone="warning">No Website</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#9E9084]">
                    <span>{activeLead.business.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#E07A5F]" />
                      {activeLead.business.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#F4EBD9]">
                      <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                      {activeLead.business.rating.toFixed(1)} ({activeLead.business.reviewCount})
                    </span>
                    <span className="font-mono text-[#E07A5F] font-semibold">
                      Score: {activeLead.computedScore}/100
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {nextStage && activeStage.key !== 'CLOSED' && (
                    <button
                      type="button"
                      onClick={() => handleStageChange(nextStage.targetStatus, nextStage.label)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        nextStage.key === 'CONVERTED'
                          ? 'bg-[#68D391] hover:bg-[#57C280] text-[#12100E]'
                          : 'bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E]'
                      }`}
                    >
                      {nextStage.key === 'CONVERTED' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Converted
                        </>
                      ) : (
                        <>
                          Next: {nextStage.label} <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {activeStage.key !== 'CONVERTED' && activeStage.key !== 'CLOSED' && (
                    <button
                      type="button"
                      onClick={() => handleStageChange('CONVERTED', 'Converted')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#68D391]/15 hover:bg-[#68D391]/25 border border-[#68D391]/35 text-[#68D391] text-xs font-semibold cursor-pointer"
                      title="Mark this business as a paying client"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Won
                    </button>
                  )}

                  {activeStage.key !== 'CLOSED' ? (
                    <button
                      type="button"
                      onClick={() => handleStageChange('CLOSED', 'Not Interested')}
                      className="p-2 rounded-xl bg-[#201B16] hover:bg-red-500/15 border border-[#332A22] hover:border-red-500/30 text-[#8C7F73] hover:text-red-300 cursor-pointer"
                      title="Mark as Not Interested"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStageChange('GATHERED', 'New Lead')}
                      className="px-3 py-2 rounded-xl bg-[#201B16] border border-[#332A22] text-xs text-[#C4B5A5] hover:text-[#F4EBD9] cursor-pointer"
                    >
                      Reopen Lead
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveLead(activeLead.business.id, activeLead.business.name)}
                    className="p-2 rounded-xl bg-[#201B16] hover:bg-red-500/15 border border-[#332A22] hover:border-red-500/30 text-[#8C7F73] hover:text-red-300 cursor-pointer"
                    title="Remove from My Leads"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Interactive 5-Step Progress Tracker */}
              <div className="pt-2 border-t border-[#241E19]">
                <div className="flex items-center justify-between text-[11px] text-[#8C7F73] mb-2">
                  <span>Deal Progress (click any step to update)</span>
                  <span className="font-mono text-[#C4B5A5]">
                    {activeStage.key === 'CONVERTED'
                      ? 'Converted Client!'
                      : activeStage.key === 'CLOSED'
                      ? 'Closed / Not Interested'
                      : `Current: ${activeStage.label}`}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {PROGRESS_STAGES.map((step, idx) => {
                    const currentIdx = PROGRESS_STAGES.findIndex((s) => s.key === activeStage.key);
                    const isCompleted = currentIdx !== -1 && idx < currentIdx;
                    const isCurrent = step.key === activeStage.key;
                    return (
                      <button
                        key={step.key}
                        type="button"
                        onClick={() => handleStageChange(step.targetStatus, step.label)}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          isCurrent
                            ? step.key === 'CONVERTED'
                              ? 'bg-[#68D391]/15 border-[#68D391] text-[#68D391]'
                              : 'bg-[#E07A5F]/15 border-[#E07A5F] text-[#F4EBD9]'
                            : isCompleted
                            ? 'bg-[#201B16] border-[#68D391]/40 text-[#C4B5A5]'
                            : 'bg-[#14110E] border-[#26211C] text-[#7C7065] hover:border-[#3D3328] hover:text-[#C4B5A5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[10px] font-bold">
                            {isCompleted ? '✓' : idx + 1}
                          </span>
                          <span className="text-[11px] font-semibold truncate">{step.shortLabel}</span>
                        </div>
                        <div className="text-[10px] opacity-75 truncate mt-0.5 hidden sm:block">
                          {step.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Inner Workspace Tabs: Demo Website | Conversation & Pitch | Details & Notes */}
            <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden">
              <div className="px-4 pt-3 border-b border-[#26211C] bg-[#15120F] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInnerTab('conversation')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    innerTab === 'conversation'
                      ? 'border-[#E07A5F] text-[#F4EBD9]'
                      : 'border-transparent text-[#8C7F73] hover:text-[#F4EBD9]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#E07A5F]" />
                  Conversation & Pitch
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#241E19] text-[#D4A373]">
                    {(activeLead.business.conversations || []).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setInnerTab('demo')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    innerTab === 'demo'
                      ? 'border-[#E07A5F] text-[#F4EBD9]'
                      : 'border-transparent text-[#8C7F73] hover:text-[#F4EBD9]'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-[#E07A5F]" />
                  Demo & Template
                  {activeHasDemo ? (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#68D391]/15 text-[#68D391]">
                      {activeDemo?.status === 'PUBLISHED' ? 'Live' : 'Ready'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#241E19] text-[#8C7F73]">
                      None
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setInnerTab('details')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    innerTab === 'details'
                      ? 'border-[#E07A5F] text-[#F4EBD9]'
                      : 'border-transparent text-[#8C7F73] hover:text-[#F4EBD9]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-[#E07A5F]" />
                  Details & Notes
                </button>
              </div>

              {/* TAB 1: DEMO WEBSITE */}
              {innerTab === 'demo' && (
                <div className="p-4 space-y-4">
                  {previewWebsite ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2B241D]">
                          <button
                            type="button"
                            onClick={() => setPreviewDevice('desktop')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                              previewDevice === 'desktop'
                                ? 'bg-[#E07A5F] text-[#12100E] font-bold'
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
                                ? 'bg-[#E07A5F] text-[#12100E] font-bold'
                                : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                            }`}
                          >
                            <Smartphone className="w-3.5 h-3.5" /> Mobile
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {liveDemoUrl ? (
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
                          ) : (
                            <button
                              type="button"
                              disabled={publishingDemo}
                              onClick={handlePublishDemoHere}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#68D391] hover:bg-[#57C280] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-60"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {publishingDemo ? 'Publishing...' : 'Publish Live Link'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => navigate(`/f/studio/${activeLead.business.id}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer"
                          >
                            <Globe className="w-3.5 h-3.5" /> Edit in Studio
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              applyTemplate('DEMO_LINK');
                              setInnerTab('conversation');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241E19] hover:bg-[#332A22] border border-[#3D3328] text-xs text-[#F4EBD9] font-medium cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Send className="w-3.5 h-3.5 text-[#E07A5F]" /> Share Demo in Chat
                          </button>
                        </div>
                      </div>

                      {/* Embedded Live Website Renderer */}
                      <div className="rounded-xl bg-[#0D0B09] border border-[#2B241D] p-3 flex justify-center overflow-auto max-h-[560px]">
                        <div
                          data-gs-preserve-theme="true"
                          className={`bg-white text-[#1A1A1A] rounded-xl overflow-hidden shadow-2xl border border-[#2B241D] transition-all ${
                            previewDevice === 'mobile' ? 'w-[375px]' : 'w-full'
                          }`}
                        >
                          <LiveWebsiteRenderer website={previewWebsite} deviceMode={previewDevice} />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-12 text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#201B16] border border-[#332A22] flex items-center justify-center mx-auto">
                        <Globe className="w-5 h-5 text-[#E07A5F]" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-[#F4EBD9]">
                          No Demo Website Created Yet
                        </h3>
                        <p className="text-xs text-[#8C7F73] max-w-md mx-auto">
                          Create a bespoke demo preview for <strong>{activeLead.business.name}</strong> right here — then share the link directly in Conversation & Pitch.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                        <button
                          type="button"
                          disabled={buildingDemo}
                          onClick={handleCreateDemoHere}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                          <BrandLogo className="w-4 h-4" tone="dark" />
                          {buildingDemo ? 'Generating Demo...' : 'Generate Demo Website Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/f/studio/${activeLead.business.id}`)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#241E19] hover:bg-[#332A22] text-xs text-[#F4EBD9] font-medium cursor-pointer"
                        >
                          Open Full Website Studio
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CONVERSATION & PITCH (OUTREACH) */}
              {innerTab === 'conversation' && (
                <div className="p-4 space-y-4">
                  {/* Conversation History */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F4EBD9]">
                        Conversation with {activeLead.business.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowReplyBox((v) => !v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#201B16] hover:bg-[#2B231D] border border-[#332A22] text-[11px] text-[#D4A373] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Log Client Reply
                      </button>
                    </div>

                    {showReplyBox && (
                      <form
                        onSubmit={handleLogClientReply}
                        className="p-3 rounded-xl bg-[#14110E] border border-[#E07A5F]/40 space-y-2"
                      >
                        <label className="block text-[11px] text-[#C4B5A5]">
                          Paste or type what the client replied (WhatsApp / Email / Call) — automatically marks lead as <strong>Replied</strong>:
                        </label>
                        <textarea
                          rows={2}
                          value={clientReplyText}
                          onChange={(e) => setClientReplyText(e.target.value)}
                          placeholder="e.g. Thanks! We loved the demo — how much will it cost and how many days?"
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
                            className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"
                          >
                            Save Client Reply
                          </button>
                        </div>
                      </form>
                    )}

                    <div
                      ref={chatScrollRef}
                      className="rounded-xl bg-[#12100E] border border-[#26211C] p-3.5 space-y-3 max-h-[260px] overflow-y-auto"
                    >
                      {(activeLead.business.conversations || []).length === 0 ? (
                        <div className="text-center py-6 text-xs text-[#7C7065]">
                          No messages yet. Pick a template below or click <strong>AI Write Pitch</strong> to start the conversation!
                        </div>
                      ) : (
                        (activeLead.business.conversations || []).map((c) => {
                          const isMe = c.sender === 'agency';
                          return (
                            <div
                              key={c.id}
                              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-wrap leading-relaxed ${
                                  isMe
                                    ? 'bg-[#2A2018] border border-[#E07A5F]/30 text-[#F4EBD9] rounded-tr-sm'
                                    : 'bg-[#1D1B1A] border border-[#332E2A] text-[#E5D7C3] rounded-tl-sm'
                                }`}
                              >
                                <div className="text-[10px] font-mono text-[#8C7F73] mb-1">
                                  {isMe ? 'You (Freelancer)' : activeLead.business.name} ·{' '}
                                  {new Date(c.timestamp).toLocaleString([], {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                                {c.text}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2B241D] bg-[#14110E] px-3 py-2">
                    <span className="text-[12px] text-[#C4B5A5]">
                      {chatMode === 'HUMAN' ? 'You are replying in this thread.' : 'AI is handling outreach on your behalf.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setChatMode((m) => (m === 'HUMAN' ? 'AI' : 'HUMAN'))}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      {chatMode === 'HUMAN' ? 'Resume AI' : 'Take Over Chat'}
                    </button>
                  </div>

                  {/* Message / Pitch Composer */}
                  <div className="rounded-xl bg-[#14110E] border border-[#2B241D] p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* Channel Toggle: WhatsApp vs Email */}
                      <div className="inline-flex rounded-lg bg-[#100E0C] border border-[#2B241D] p-0.5">
                        <button
                          type="button"
                          onClick={() => setChannel('WHATSAPP')}
                          className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                            channel === 'WHATSAPP'
                              ? 'bg-[#68D391] text-[#12100E]'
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
                              ? 'bg-[#E07A5F] text-[#12100E]'
                              : 'text-[#9E9084] hover:text-[#F4EBD9]'
                          }`}
                        >
                          Email
                        </button>
                      </div>

                      {/* Quick 1-Click Templates + AI Write */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyTemplate('NO_WEBSITE')}
                          className="px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                        >
                          No Website Pitch
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('DEMO_LINK')}
                          className="px-2.5 py-1 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
                        >
                          Share Demo Link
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

                    {chatMode === 'HUMAN' && channel === 'EMAIL' && (
                      <input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Email subject..."
                        className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                      />
                    )}

                    {chatMode === 'AI' && (
                      <p className="text-[12px] text-[#8C7F73]">
                        Use a pitch template or AI Write, then take over the chat to send the reply yourself.
                      </p>
                    )}

                    {chatMode === 'HUMAN' && (
                    <>
                    <textarea
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        channel === 'WHATSAPP'
                          ? `Write a WhatsApp message to ${activeLead.business.name}...`
                          : `Write an email pitch to ${activeLead.business.name}...`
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
                              activeLead.business.id,
                              3,
                              subject || `Following up: ${activeLead.business.name}`,
                              message || `Hi, just checking if you saw the demo for ${activeLead.business.name}.`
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
                            href={formatWhatsAppUrl(activeLead.business.phone, message)}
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
                          onClick={handleSendMessage}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-40"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {sendingMsg ? 'Sending...' : 'Send & Log'}
                        </button>
                      </div>
                    </div>
                    </>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: DETAILS & NOTES */}
              {innerTab === 'details' && (
                <div className="p-4 grid md:grid-cols-2 gap-4">
                  {/* Contact & Notes */}
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-2.5 text-xs">
                      <h4 className="font-semibold text-[#F4EBD9]">Contact Information</h4>
                      <div className="flex items-center justify-between gap-2 text-[#C4B5A5]">
                        <span className="inline-flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-[#E07A5F]" />
                          {activeLead.business.phone || 'Not listed'}
                        </span>
                        {activeLead.business.phone && (
                          <button
                            type="button"
                            onClick={() => copyText('phone', activeLead.business.phone, 'Phone')}
                            className="text-[11px] text-[#E07A5F] hover:underline cursor-pointer"
                          >
                            Copy
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[#C4B5A5]">
                        <span className="inline-flex items-center gap-2 truncate">
                          <Mail className="w-3.5 h-3.5 text-[#E07A5F] shrink-0" />
                          <span className="truncate">{activeLead.business.email || 'Not listed'}</span>
                        </span>
                        {activeLead.business.email && (
                          <button
                            type="button"
                            onClick={() => copyText('email', activeLead.business.email!, 'Email')}
                            className="text-[11px] text-[#E07A5F] hover:underline cursor-pointer shrink-0"
                          >
                            Copy
                          </button>
                        )}
                      </div>
                      <div className="flex items-start gap-2 text-[#9E9084]">
                        <MapPin className="w-3.5 h-3.5 text-[#E07A5F] shrink-0 mt-0.5" />
                        <span>{activeLead.business.address || activeLead.business.location}</span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-[#F4EBD9]">My Notes</h4>
                        <button
                          type="button"
                          onClick={handleSaveNotes}
                          className="px-2.5 py-1 rounded-lg bg-[#E07A5F] text-[#12100E] text-[11px] font-bold cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        onBlur={handleSaveNotes}
                        placeholder="Add private notes about this business (e.g. owner name, call time, budget discussed)..."
                        className="w-full p-3 rounded-lg bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                      />
                    </div>
                  </div>

                  {/* Opportunity Score Breakdown */}
                  {breakdown && (
                    <div className="rounded-xl bg-[#14110E] border border-[#26211C] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-semibold text-[#F4EBD9]">Opportunity Score</h4>
                          <p className="text-[11px] text-[#8C7F73]">Why this business is a good lead</p>
                        </div>
                        <span className="text-2xl font-bold font-mono text-[#E07A5F]">
                          {breakdown.total}/100
                        </span>
                      </div>
                      <div className="space-y-2.5 pt-1">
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
                  )}
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
};

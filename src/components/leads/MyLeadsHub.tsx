import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Search,
  Globe,
  MessageSquare,
  Trash2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Plus,
  BookmarkCheck,
  Compass,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService } from '../../services/leadService.ts';
import { demoService } from '../../services/demoService.ts';
import type { BusinessStatus } from '../../types/index.ts';
import { Badge, EmptyState } from '../ui/index.tsx';
import { BusinessWorkspacePanel } from './BusinessWorkspacePanel.tsx';

type SimpleStageKey = 'NEW' | 'DEMO' | 'CONTACTED' | 'REPLIED' | 'CONVERTED' | 'CLOSED';

interface StageDef {
  key: SimpleStageKey;
  label: string;
  shortLabel: string;
  targetStatus: BusinessStatus;
  tone: 'neutral' | 'info' | 'warning' | 'accent' | 'success' | 'danger';
  description: string;
}

const PROGRESS_STAGES: StageDef[] = [
  { key: 'NEW', label: 'New Lead', shortLabel: 'New', targetStatus: 'GATHERED', tone: 'neutral', description: 'Shortlisted lead' },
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

export const MyLeadsHub: React.FC = () => {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fpId = session!.freelancerProfile!.id;

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | SimpleStageKey>('ALL');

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
  const activeStage = activeEntry?.stage || PROGRESS_STAGES[0];
  const nextStage = getNextStage(activeStage.key);

  const handleStageChange = async (targetStatus: BusinessStatus, label: string) => {
    if (!activeLead) return;
    await leadService.updateStatus(activeLead.business.id, targetStatus);
    toast(`${activeLead.business.name} moved to "${label}"`, 'success');
    if (targetStatus === 'CONVERTED') {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    }
  };

  const handleRemoveLead = (bizId: string, name: string) => {
    leadService.unsaveLead(bizId);
    toast(`Removed ${name} from My Leads`, 'info');
    if (leadId === bizId) {
      navigate('/f/leads');
    }
  };

  if (savedLeads.length === 0) {
    return (
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <EmptyState
          icon={<BookmarkCheck className="w-6 h-6" />}
          title="Your My Leads hub is empty"
          description="Discover businesses in Find Businesses, inspect their Google photos & details, and click Create Demo — any business you create a demo for or pitch automatically appears here."
          action={
            <button
              onClick={() => navigate('/f/discover')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-white text-xs font-bold cursor-pointer"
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

      {!leadId && (
        <div className="relative max-w-md">
          <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business name or city..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] focus:border-[#E07A5F] focus:outline-none text-xs text-[#F4EBD9] placeholder-[#7C7065]"
          />
        </div>
      )}

      {/* Leads Grid View */}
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
          <p className="text-sm text-[#C4B5A5]">This lead is not in your My Leads hub.</p>
          <button
            type="button"
            onClick={() => navigate('/f/leads')}
            className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
          >
            Back to leads
          </button>
        </div>
      )}

      {/* Selected Lead Detail View — Uses Unified BusinessWorkspacePanel + My Leads Deal Progress */}
      {leadId && activeLead && (
        <div className="space-y-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/f/leads')}
            className="text-xs font-semibold text-[#E07A5F] hover:text-[#F4EBD9] cursor-pointer"
          >
            ← All leads
          </button>

          <BusinessWorkspacePanel
            lead={activeLead}
            mode="leads"
            defaultTab="conversation"
            onOpenFullStudio={() => navigate(`/f/studio/${activeLead.business.id}`)}
            headerActions={
              <>
                <Badge tone={activeStage.tone}>{activeStage.label}</Badge>
                {nextStage && activeStage.key !== 'CLOSED' && (
                  <button
                    type="button"
                    onClick={() => handleStageChange(nextStage.targetStatus, nextStage.label)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      nextStage.key === 'CONVERTED'
                        ? 'bg-[#68D391] hover:bg-[#57C280] text-[#12100E]'
                        : 'bg-[#E07A5F] hover:bg-[#D46B50] text-white'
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
              </>
            }
            headerExtra={
              <div className="pt-3 border-t border-[#241E19]">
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
            }
          />
        </div>
      )}
    </div>
  );
};

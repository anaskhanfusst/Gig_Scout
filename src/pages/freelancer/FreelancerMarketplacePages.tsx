import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Briefcase, Send, MessageSquare, FolderKanban, Plus, Trash2, CheckCircle2, ExternalLink,
  Bot, ShieldCheck, Radio, Star, Search, Sparkles, X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { requirementService, proposalService, projectService, reviewService, messageService } from '../../services/marketplaceServices.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { crmService } from '../../services/crmService.ts';
import { DEFAULT_AI_BUDGETS } from '../../services/aiAssistantService.ts';
import type { MilestoneDraft } from '../../types/index.ts';
import { Badge, EmptyState, Modal, RatingStars, StatCard, formatMoney } from '../../components/ui/index.tsx';
import { BuildWorkspaceTabs } from './workspaceTabs.tsx';

export const FreelancerMarketplacePage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const fp = session!.freelancerProfile!;
  const fpId = fp.id;
  const mySkills = fp.skills || [];
  const mySkillsLower = new Set(mySkills.map((s) => s.toLowerCase()));

  const resolveInitialTab = (): 'broadcasted' | 'invited' | 'proposals' | 'messages' => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'broadcasted' || paramTab === 'invited' || paramTab === 'proposals' || paramTab === 'messages') {
      return paramTab;
    }
    const reqId = searchParams.get('requestId');
    if (reqId) {
      const found = db.requirements.find((r) => r.id === reqId);
      if (found?.visibility === 'INVITED') return 'invited';
    }
    return 'broadcasted';
  };

  const [tab, setTab] = useState<'broadcasted' | 'invited' | 'proposals' | 'messages'>(resolveInitialTab);
  const [highlightedReqId, setHighlightedReqId] = useState<string | null>(() => searchParams.get('requestId'));
  const [broadcastSearch, setBroadcastSearch] = useState('');
  const [broadcastSkillFilter, setBroadcastSkillFilter] = useState<string>('ALL');
  const [matchMySkillsOnly, setMatchMySkillsOnly] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [inviteStatusFilter, setInviteStatusFilter] = useState<'ALL' | 'OPEN'>('ALL');

  const paramTab = searchParams.get('tab');
  const paramReqId = searchParams.get('requestId');

  useEffect(() => {
    if (paramTab === 'broadcasted' || paramTab === 'invited' || paramTab === 'proposals' || paramTab === 'messages') {
      setTab(paramTab);
    } else if (paramReqId) {
      const found = db.requirements.find((r) => r.id === paramReqId);
      if (found) setTab(found.visibility === 'INVITED' ? 'invited' : 'broadcasted');
    }
    if (paramReqId) {
      setHighlightedReqId(paramReqId);
      setBroadcastSearch('');
      setBroadcastSkillFilter('ALL');
      setMatchMySkillsOnly(false);
      setInviteSearch('');
      setInviteStatusFilter('ALL');
    }
  }, [paramTab, paramReqId, db.requirements]);

  useEffect(() => {
    if (!highlightedReqId) return;
    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`req-card-${highlightedReqId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
    const clearTimer = window.setTimeout(() => {
      setHighlightedReqId((curr) => (curr === highlightedReqId ? null : curr));
    }, 4500);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightedReqId, tab]);

  const handleSelectTab = (nextTab: 'broadcasted' | 'invited' | 'proposals' | 'messages') => {
    setTab(nextTab);
    setHighlightedReqId(null);
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const [proposeReqId, setProposeReqId] = useState<string | null>(null);
  const [counterPropId, setCounterPropId] = useState<string | null>(null);
  const [cover, setCover] = useState('');
  const [price, setPrice] = useState('100000');
  const [days, setDays] = useState('14');
  const [counterPrice, setCounterPrice] = useState('');
  const [counterDays, setCounterDays] = useState('14');
  const [counterNote, setCounterNote] = useState('');
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [msgText, setMsgText] = useState('');

  const allReqs = requirementService.listForFreelancer(fpId);
  const broadcastedReqs = allReqs.filter((r) => r.visibility === 'PUBLIC');
  const specialInviteReqs = allReqs.filter((r) => r.visibility === 'INVITED' && r.invitedFreelancerIds.includes(fpId));
  const openInvitesCount = specialInviteReqs.filter((r) => r.status === 'OPEN').length;
  const myProposals = proposalService.listForFreelancer(fpId);
  const convs = db.conversations.filter((c) => c.freelancerId === fpId);
  const activeConv = convs.find((c) => c.id === activeConvId) || convs[0];
  const convMsgs = activeConv ? db.messages.filter((m) => m.conversationId === activeConv.id) : [];

  const filteredBroadcasted = broadcastedReqs.filter((r) => {
    if (matchMySkillsOnly && mySkillsLower.size > 0) {
      const hasOverlap = r.skills.some((s) => mySkillsLower.has(s.toLowerCase()));
      if (!hasOverlap) return false;
    }
    if (broadcastSkillFilter !== 'ALL') {
      const hasSkill = r.skills.some((s) => s.toLowerCase() === broadcastSkillFilter.toLowerCase());
      if (!hasSkill) return false;
    }
    if (broadcastSearch.trim()) {
      const q = broadcastSearch.toLowerCase();
      const cust = db.customers.find((c) => c.id === r.customerId);
      const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
      const hay = `${r.title} ${r.description} ${r.category} ${r.skills.join(' ')} ${cust?.companyName || ''} ${cu?.name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredInvites = specialInviteReqs.filter((r) => {
    if (inviteStatusFilter === 'OPEN' && r.status !== 'OPEN') return false;
    if (inviteSearch.trim()) {
      const q = inviteSearch.toLowerCase();
      const cust = db.customers.find((c) => c.id === r.customerId);
      const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
      const hay = `${r.title} ${r.description} ${r.category} ${r.skills.join(' ')} ${cust?.companyName || ''} ${cu?.name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const renderRequirementCard = (r: (typeof allReqs)[number], isSpecialInvite: boolean) => {
    const cust = db.customers.find((c) => c.id === r.customerId);
    const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
    const already = myProposals.some((p) => p.requirementId === r.id && p.status !== 'WITHDRAWN');
    const matchedSkills = r.skills.filter((s) => mySkillsLower.has(s.toLowerCase()));

    const isHighlighted = highlightedReqId === r.id;

    return (
      <div
        key={r.id}
        id={`req-card-${r.id}`}
        className={`rounded-2xl bg-[#181512] border p-5 space-y-3 transition-all ${
          isHighlighted
            ? 'border-[#E07A5F] ring-2 ring-[#E07A5F]/60 shadow-lg'
            : isSpecialInvite
            ? 'border-[#E07A5F]/40'
            : 'border-[#2B241D]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold">{r.title}</h3>
              {isSpecialInvite ? (
                <Badge tone="accent">
                  <Star className="w-3 h-3" /> Special Invite
                </Badge>
              ) : (
                <Badge tone="info">
                  <Radio className="w-3 h-3" /> Broadcasted
                </Badge>
              )}
              <Badge tone={r.status === 'OPEN' ? 'success' : 'neutral'}>{r.status}</Badge>
              {!isSpecialInvite && matchedSkills.length > 0 && (
                <Badge tone="success">
                  <Sparkles className="w-3 h-3" /> {matchedSkills.length} Skill Match
                </Badge>
              )}
            </div>
            <div className="text-[11px] text-[#8C7F73] mt-1">
              {cust?.companyName || cu?.name || 'Customer'} · {r.category} · Due {r.deadline}
            </div>
          </div>
          <div className="text-sm font-mono font-bold text-[#E07A5F]">
            {formatMoney(r.budgetMin, r.currency)} – {formatMoney(r.budgetMax, r.currency)}
          </div>
        </div>
        <p className="text-xs text-[#C4B5A5] leading-relaxed">{r.description}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#241E19]">
          <div className="flex flex-wrap gap-1.5">
            {r.skills.map((s) => {
              const isMatch = mySkillsLower.has(s.toLowerCase());
              return (
                <Badge key={s} tone={isMatch ? 'accent' : 'neutral'}>
                  {s}
                </Badge>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const conv = messageService.getOrCreateConversation(r.customerId, fpId, r.title, 'REQUIREMENT', r.id);
                setActiveConvId(conv.id);
                setTab('messages');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#241E19] text-xs cursor-pointer"
            >
              Message
            </button>
            {r.status === 'OPEN' && !already && (
              <button
                onClick={() => {
                  setProposeReqId(r.id);
                  setPrice(String(Math.round((r.budgetMin + r.budgetMax) / 2)));
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"
              >
                Submit Proposal
              </button>
            )}
            {already && <Badge tone="success">Proposal sent</Badge>}
          </div>
        </div>
      </div>
    );
  };

  const submitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposeReqId) return;
    const pNum = Number(price);
    const dNum = Number(days);
    const ms: MilestoneDraft[] = [
      { title: 'Design & planning', amount: Math.round(pNum * 0.4), dueInDays: Math.max(2, Math.round(dNum * 0.35)) },
      { title: 'Build & launch', amount: pNum - Math.round(pNum * 0.4), dueInDays: dNum },
    ];
    try {
      await proposalService.submit({ requirementId: proposeReqId, freelancerId: fpId, coverLetter: cover, price: pNum, timelineDays: dNum, milestones: ms });
      toast('Proposal submitted to customer!', 'success');
      setProposeReqId(null);
      setCover('');
      setTab('proposals');
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const sendCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterPropId) return;
    await proposalService.counter(counterPropId, 'FREELANCER', Number(counterPrice), Number(counterDays), counterNote);
    toast('Updated offer sent to customer', 'success');
    setCounterPropId(null);
    setCounterNote('');
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-[#26211C] pb-3">
        {([
          ['broadcasted', `Broadcasted Requests (${broadcastedReqs.length})`, Radio],
          ['invited', `Special Invites (${specialInviteReqs.length})`, Star],
          ['proposals', `My Proposals (${myProposals.length})`, Send],
          ['messages', `Messages (${convs.length})`, MessageSquare],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => handleSelectTab(id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              tab === id ? 'bg-[#E07A5F] text-[#12100E]' : 'bg-[#181512] text-[#9E9084] border border-[#2B241D]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
            {id === 'invited' && openInvitesCount > 0 && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                  tab === id ? 'bg-black/20 text-[#12100E]' : 'bg-[#E07A5F] text-white'
                }`}
              >
                {openInvitesCount} new
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'broadcasted' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={broadcastSearch}
                  onChange={(e) => setBroadcastSearch(e.target.value)}
                  placeholder="Search broadcasted requests by skill, category, or keyword..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] placeholder:text-[#8C7F73] focus:outline-none focus:border-[#E07A5F]"
                />
                {broadcastSearch && (
                  <button
                    type="button"
                    onClick={() => setBroadcastSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMatchMySkillsOnly((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  matchMySkillsOnly
                    ? 'bg-[#E07A5F] text-[#12100E] border-[#E07A5F]'
                    : 'bg-[#12100E] text-[#C4B5A5] border-[#332A22] hover:border-[#E07A5F]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Match My Skills</span>
              </button>
            </div>

            {mySkills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase text-[#8C7F73] mr-1">Filter by skill:</span>
                <button
                  type="button"
                  onClick={() => setBroadcastSkillFilter('ALL')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                    broadcastSkillFilter === 'ALL'
                      ? 'bg-[#E07A5F] text-[#12100E] font-bold'
                      : 'bg-[#201B16] text-[#9E9084] hover:text-[#F4EBD9]'
                  }`}
                >
                  All Skills
                </button>
                {mySkills.slice(0, 8).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setBroadcastSkillFilter(broadcastSkillFilter === skill ? 'ALL' : skill)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                      broadcastSkillFilter === skill
                        ? 'bg-[#E07A5F] text-[#12100E] font-bold'
                        : 'bg-[#201B16] text-[#9E9084] hover:text-[#F4EBD9]'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredBroadcasted.length === 0 ? (
            <EmptyState
              icon={<Radio className="w-5 h-5" />}
              title={broadcastedReqs.length === 0 ? 'No broadcasted requests yet' : 'No matching broadcasted requests'}
              description={
                broadcastedReqs.length === 0
                  ? 'When customers broadcast a project requirement to all freelancers, it appears here.'
                  : 'Try clearing your search or skill filter to see all broadcasted customer requests.'
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredBroadcasted.map((r) => renderRequirementCard(r, false))}
            </div>
          )}
        </div>
      )}

      {tab === 'invited' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={inviteSearch}
                onChange={(e) => setInviteSearch(e.target.value)}
                placeholder="Search your special invites by title, client, or skill..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#12100E] border border-[#332A22] text-xs text-[#F4EBD9] placeholder:text-[#8C7F73] focus:outline-none focus:border-[#E07A5F]"
              />
              {inviteSearch && (
                <button
                  type="button"
                  onClick={() => setInviteSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setInviteStatusFilter('ALL')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  inviteStatusFilter === 'ALL'
                    ? 'bg-[#E07A5F] text-[#12100E] border-[#E07A5F]'
                    : 'bg-[#12100E] text-[#9E9084] border-[#332A22]'
                }`}
              >
                All ({specialInviteReqs.length})
              </button>
              <button
                type="button"
                onClick={() => setInviteStatusFilter('OPEN')}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  inviteStatusFilter === 'OPEN'
                    ? 'bg-[#E07A5F] text-[#12100E] border-[#E07A5F]'
                    : 'bg-[#12100E] text-[#9E9084] border-[#332A22]'
                }`}
              >
                Open ({openInvitesCount})
              </button>
            </div>
          </div>

          {filteredInvites.length === 0 ? (
            <EmptyState
              icon={<Star className="w-5 h-5" />}
              title={specialInviteReqs.length === 0 ? 'No special invites yet' : 'No matching special invites'}
              description={
                specialInviteReqs.length === 0
                  ? 'Direct project requests sent specifically to you by customers will appear here.'
                  : 'Try adjusting your search query or status filter.'
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredInvites.map((r) => renderRequirementCard(r, true))}
            </div>
          )}
        </div>
      )}

      {tab === 'proposals' && (
        <div className="space-y-3">
          {myProposals.length === 0 ? (
            <EmptyState icon={<Send className="w-5 h-5" />} title="No proposals submitted yet" description="Browse Broadcasted Requests or Special Invites and submit your first proposal." />
          ) : (
            myProposals.map((p) => {
              const req = db.requirements.find((r) => r.id === p.requirementId);
              return (
                <div key={p.id} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm">{req?.title || 'Requirement'}</div>
                      <div className="text-[11px] text-[#8C7F73]">{formatMoney(p.price, req?.currency)} · {p.timelineDays} days</div>
                    </div>
                    <Badge tone={p.status === 'ACCEPTED' ? 'success' : p.status === 'REJECTED' || p.status === 'NOT_SELECTED' ? 'danger' : p.status === 'COUNTERED' ? 'warning' : 'info'}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#C4B5A5]">{p.coverLetter}</p>
                  {p.negotiation.length > 0 && (
                    <div className="rounded-xl bg-[#12100E] border border-[#241E19] p-3 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase text-[#8C7F73]">Negotiation history</div>
                      {p.negotiation.map((n) => (
                        <div key={n.id} className="text-xs flex justify-between gap-2">
                          <span><strong>{n.by}:</strong> {n.note}</span>
                          <span className="font-mono text-[#E07A5F]">{formatMoney(n.price, req?.currency)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    {(p.status === 'SUBMITTED' || p.status === 'COUNTERED') && (
                      <>
                        <button
                          onClick={() => {
                            setCounterPropId(p.id);
                            setCounterPrice(String(p.price));
                            setCounterDays(String(p.timelineDays));
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#241E19] text-xs cursor-pointer"
                        >
                          Counter / Revise
                        </button>
                        <button onClick={() => { proposalService.withdraw(p.id); toast('Proposal withdrawn', 'info'); }} className="px-3 py-1.5 rounded-lg bg-red-500/15 text-red-300 text-xs cursor-pointer">
                          Withdraw
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'messages' && (
        <div className="grid md:grid-cols-[260px_1fr] gap-4 rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden min-h-[420px]">
          <div className="border-r border-[#241E19] p-2 space-y-1">
            {convs.length === 0 ? (
              <div className="p-4 text-xs text-[#8C7F73]">No conversations yet.</div>
            ) : (
              convs.map((c) => {
                const cust = db.customers.find((x) => x.id === c.customerId);
                const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
                return (
                  <button key={c.id} onClick={() => setActiveConvId(c.id)} className={`w-full text-left p-3 rounded-xl text-xs cursor-pointer ${activeConv?.id === c.id ? 'bg-[#29221C]' : 'hover:bg-[#201B16]'}`}>
                    <div className="font-semibold truncate">{cu?.name || 'Customer'}</div>
                    <div className="text-[11px] text-[#8C7F73] truncate">{c.subject}</div>
                  </button>
                );
              })
            )}
          </div>
          <div className="flex flex-col">
            <div className="flex-1 p-4 space-y-2 overflow-y-auto max-h-96">
              {convMsgs.map((m) => {
                const mine = m.senderUserId === session?.user.id;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs ${mine ? 'bg-[#E07A5F] text-[#12100E] font-medium' : 'bg-[#241E19] text-[#F4EBD9]'}`}>
                      {m.text}
                    </div>
                  </div>
                );
              })}
            </div>
            {activeConv && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  messageService.sendMessage(activeConv.id, session!.user.id, msgText);
                  setMsgText('');
                }}
                className="p-3 border-t border-[#241E19] flex gap-2"
              >
                <input value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Write a message..." className="flex-1 px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
                <button className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Send</button>
              </form>
            )}
          </div>
        </div>
      )}

      {proposeReqId && (
        <Modal title="Submit Proposal" onClose={() => setProposeReqId(null)}>
          <form onSubmit={submitProposal} className="space-y-3">
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Proposed Price (PKR)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" required />
            </div>
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Timeline (days)</label>
              <input type="number" value={days} onChange={(e) => setDays(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" required />
            </div>
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Cover Letter</label>
              <textarea value={cover} onChange={(e) => setCover(e.target.value)} rows={4} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" required />
            </div>
            <button className="w-full py-2.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Send Proposal</button>
          </form>
        </Modal>
      )}

      {counterPropId && (
        <Modal title="Revise / Counter Offer" onClose={() => setCounterPropId(null)}>
          <form onSubmit={sendCounter} className="space-y-3">
            <input type="number" value={counterPrice} onChange={(e) => setCounterPrice(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" placeholder="New price" required />
            <input type="number" value={counterDays} onChange={(e) => setCounterDays(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" placeholder="Timeline days" required />
            <textarea value={counterNote} onChange={(e) => setCounterNote(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" placeholder="Note to customer..." required />
            <button className="w-full py-2.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Send Offer</button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export const FreelancerProjectsPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const projects = projectService.listForFreelancer(fpId);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
      <BuildWorkspaceTabs />
      {projects.length === 0 ? (
        <EmptyState icon={<FolderKanban className="w-5 h-5" />} title="No platform projects yet" description="When a customer accepts your proposal, the project appears here." action={<button onClick={() => navigate('/f/marketplace')} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">View Requests</button>} />
      ) : (
        projects.map((p) => {
          const cust = db.customers.find((c) => c.id === p.customerId);
          const approved = p.milestones.filter((m) => m.status === 'APPROVED').length;
          return (
            <button key={p.id} onClick={() => navigate(`/f/projects/${p.id}`)} className="w-full text-left rounded-2xl bg-[#181512] border border-[#2B241D] hover:border-[#E07A5F]/50 p-5 flex flex-wrap items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{p.title}</span>
                  <Badge tone={p.status === 'COMPLETED' ? 'success' : 'info'}>{p.status}</Badge>
                </div>
                <div className="text-xs text-[#8C7F73] mt-1">{cust?.companyName || 'Customer'} · {approved}/{p.milestones.length} milestones approved</div>
              </div>
              <div className="font-mono text-sm font-bold text-[#E07A5F]">{formatMoney(p.price, p.currency)}</div>
            </button>
          );
        })
      )}
    </div>
  );
};

export const FreelancerProjectDetailPage: React.FC = () => {
  const { projectId = '' } = useParams();
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const proj = projectService.getById(projectId);
  const [liveUrl, setLiveUrl] = useState('');
  const [summary, setSummary] = useState('');
  const fpId = session?.freelancerProfile?.id;
  const already = fpId ? db.freelancers.find((f) => f.id === fpId)?.portfolio.some((p) => p.title === proj?.title) : false;

  if (!proj) return <div className="p-6 text-sm text-[#8C7F73]">Project not found.</div>;

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      <BuildWorkspaceTabs />
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{proj.title}</h2>
          <div className="text-xs text-[#8C7F73]">Started {new Date(proj.startedAt).toLocaleDateString()}</div>
          {db.requirements.find((r) => r.id === proj.requirementId)?.description && (
            <p className="text-xs text-[#C4B5A5] mt-2 max-w-xl">{db.requirements.find((r) => r.id === proj.requirementId)?.description}</p>
          )}
        </div>
        <div className="text-right">
          <Badge tone={proj.status === 'COMPLETED' ? 'success' : 'info'}>{proj.status}</Badge>
          <div className="font-mono font-bold text-sm text-[#E07A5F] mt-1">{formatMoney(proj.price, proj.currency)}</div>
          {proj.status === 'ACTIVE' && (
            <button
              type="button"
              onClick={async () => {
                await projectService.completeProject(proj.id);
                setSummary(`${proj.title} delivered.`);
                toast('Project marked completed', 'success');
              }}
              className="mt-2 px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"
            >
              Mark completed
            </button>
          )}
        </div>
      </div>
      {proj.status === 'COMPLETED' && !already && fpId && (
        <div className="rounded-2xl border border-[#2B241D] bg-[#181512] p-4 space-y-2">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#8C7F73]">Add to portfolio</div>
          <p className="text-sm">{proj.title}</p>
          <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="Live URL" className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="One-line summary" className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <button
            type="button"
            onClick={() => {
              if (!liveUrl.trim()) {
                toast('Paste the live link first', 'error');
                return;
              }
              freelancerService.addPortfolioItem(fpId, {
                title: proj.title,
                description: summary.trim() || proj.title,
                url: liveUrl.trim(),
                tags: ['Project'],
              });
              toast('Published to your portfolio', 'success');
            }}
            className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"
          >
            Publish
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Milestones</h3>
        {proj.milestones.map((m) => (
          <div key={m.id} className="p-4 rounded-xl bg-[#201B16] border border-[#2B241D] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">{m.title}</div>
              <div className="text-[11px] text-[#8C7F73]">{formatMoney(m.amount, proj.currency)} · Due {m.dueDate}</div>
              {m.note && <div className="text-[11px] text-amber-300 mt-1">Customer note: {m.note}</div>}
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={m.status === 'APPROVED' ? 'success' : m.status === 'SUBMITTED' ? 'info' : m.status === 'CHANGES_REQUESTED' ? 'warning' : 'neutral'}>{m.status}</Badge>
              {proj.status === 'ACTIVE' && (m.status === 'PENDING' || m.status === 'CHANGES_REQUESTED') && (
                <button onClick={async () => { await projectService.updateMilestone(proj.id, m.id, 'IN_PROGRESS'); toast('Milestone started', 'info'); }} className="px-3 py-1.5 rounded-lg bg-[#2B241D] text-xs cursor-pointer">Start</button>
              )}
              {proj.status === 'ACTIVE' && m.status === 'IN_PROGRESS' && (
                <button onClick={async () => { await projectService.updateMilestone(proj.id, m.id, 'SUBMITTED'); toast('Milestone submitted for approval', 'success'); }} className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Submit Work</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FreelancerEarningsPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const s = crmService.getEarningsSummary(session!.freelancerProfile!.id);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Earned" value={formatMoney(s.totalPaid, 'PKR')} />
        <StatCard label="Total Pending" value={formatMoney(s.totalPending, 'PKR')} />
        <StatCard label="External Clients Paid" value={formatMoney(s.externalPaid, 'PKR')} sub={`${s.invoices.length} invoices`} />
        <StatCard label="Marketplace Paid" value={formatMoney(s.marketPaid, 'PKR')} sub={`${s.projects.length} projects`} />
      </div>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Recent Invoices (External Leads)</h3>
        {s.invoices.length === 0 ? (
          <p className="text-xs text-[#8C7F73]">No invoices yet.</p>
        ) : (
          s.invoices.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between p-3 rounded-xl bg-[#201B16] text-xs">
              <span>{inv.invoiceNumber} · {inv.clientName}</span>
              <span className="flex items-center gap-2"><Badge tone={inv.status === 'PAID' ? 'success' : 'warning'}>{inv.status}</Badge><span className="font-mono font-bold">{formatMoney(inv.total, inv.currency)}</span></span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const FreelancerProfilePage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const { toast } = useToast();
  const fp = session!.freelancerProfile!;
  const view = freelancerService.getById(fp.id)!;
  const reviews = reviewService.listForFreelancer(fp.id);

  const [headline, setHeadline] = useState(fp.headline);
  const [bio, setBio] = useState(fp.bio);
  const [skillsText, setSkillsText] = useState(fp.skills.join(', '));
  const [rate, setRate] = useState(String(fp.hourlyRate));
  const [location, setLocation] = useState(fp.location);
  const [availability, setAvailability] = useState(fp.availability);
  const [pfTitle, setPfTitle] = useState('');
  const [pfDesc, setPfDesc] = useState('');

  const initialBudgets = { ...DEFAULT_AI_BUDGETS, ...(fp.aiBudgets || {}) };
  const [landingMin, setLandingMin] = useState(String(initialBudgets.landingMin));
  const [landingMax, setLandingMax] = useState(String(initialBudgets.landingMax));
  const [businessMin, setBusinessMin] = useState(String(initialBudgets.businessMin));
  const [businessMax, setBusinessMax] = useState(String(initialBudgets.businessMax));
  const [ecommerceMin, setEcommerceMin] = useState(String(initialBudgets.ecommerceMin));
  const [ecommerceMax, setEcommerceMax] = useState(String(initialBudgets.ecommerceMax));
  const [typicalDelivery, setTypicalDelivery] = useState(initialBudgets.typicalDelivery);
  const [customInstructions, setCustomInstructions] = useState(initialBudgets.customInstructions || '');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await freelancerService.updateProfile(fp.id, {
      headline,
      bio,
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      hourlyRate: Number(rate) || fp.hourlyRate,
      location,
      availability,
      aiBudgets: {
        landingMin: Number(landingMin) || DEFAULT_AI_BUDGETS.landingMin,
        landingMax: Number(landingMax) || DEFAULT_AI_BUDGETS.landingMax,
        businessMin: Number(businessMin) || DEFAULT_AI_BUDGETS.businessMin,
        businessMax: Number(businessMax) || DEFAULT_AI_BUDGETS.businessMax,
        ecommerceMin: Number(ecommerceMin) || DEFAULT_AI_BUDGETS.ecommerceMin,
        ecommerceMax: Number(ecommerceMax) || DEFAULT_AI_BUDGETS.ecommerceMax,
        typicalDelivery: typicalDelivery.trim() || DEFAULT_AI_BUDGETS.typicalDelivery,
        customInstructions: customInstructions.trim(),
      },
    });
    toast('Profile & AI budget settings updated', 'success');
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <RatingStars rating={view.avgRating} count={view.reviewCount} />
          <Badge tone="info">Rank Score: {view.rankScore}</Badge>
          {fp.verified && <Badge tone="success"><CheckCircle2 className="w-3 h-3" /> Verified</Badge>}
        </div>
        <Link to={`/dev/${fp.username}`} className="flex items-center gap-1.5 text-xs text-[#E07A5F] hover:underline">
          <ExternalLink className="w-3.5 h-3.5" /> View public profile
        </Link>
      </div>

      <form onSubmit={save} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <h3 className="text-sm font-semibold">Professional Profile</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Headline" className="px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="Hourly rate" className="px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <select value={availability} onChange={(e) => setAvailability(e.target.value as any)} className="px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs">
            <option value="AVAILABLE">Available</option>
            <option value="LIMITED">Limited</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>
        </div>
        <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma separated)" className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Bio..." className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />

        <div className="pt-4 border-t border-[var(--gs-divider)] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[var(--gs-accent)]" />
              <h4 className="text-sm font-semibold">AI Chat Assistant · Website Budgets & Rules</h4>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full gs-surface-inner text-[var(--gs-accent)] font-semibold">
              Currency: {fp.currency}
            </span>
          </div>
          <p className="text-xs text-[var(--gs-text-muted)] leading-relaxed flex items-start gap-2 p-3 rounded-xl gs-surface-inner border border-[var(--gs-border)]">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              When you enable <strong>Chat by AI</strong> in Conversations, your AI uses your skills, bio, portfolio, and these website budget ranges to answer client questions & gather requirements. It will <strong>never finalize or confirm a deal</strong> without your personal approval.
            </span>
          </p>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl gs-surface-inner border border-[var(--gs-border)] space-y-2">
              <div className="font-semibold text-[11px]">Landing / Starter Site ({fp.currency})</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Min</label>
                  <input type="number" value={landingMin} onChange={(e) => setLandingMin(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Max</label>
                  <input type="number" value={landingMax} onChange={(e) => setLandingMax(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl gs-surface-inner border border-[var(--gs-border)] space-y-2">
              <div className="font-semibold text-[11px]">Business Website ({fp.currency})</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Min</label>
                  <input type="number" value={businessMin} onChange={(e) => setBusinessMin(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Max</label>
                  <input type="number" value={businessMax} onChange={(e) => setBusinessMax(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl gs-surface-inner border border-[var(--gs-border)] space-y-2">
              <div className="font-semibold text-[11px]">E-Commerce / Custom ({fp.currency})</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Min</label>
                  <input type="number" value={ecommerceMin} onChange={(e) => setEcommerceMin(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--gs-text-muted)] block mb-0.5">Max</label>
                  <input type="number" value={ecommerceMax} onChange={(e) => setEcommerceMax(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-[var(--gs-text-muted)] block mb-1">Typical Delivery Time</label>
              <input value={typicalDelivery} onChange={(e) => setTypicalDelivery(e.target.value)} placeholder="e.g. 5–14 days" className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
            </div>
            <div>
              <label className="text-[11px] text-[var(--gs-text-muted)] block mb-1">AI Assistant Custom Note (optional)</label>
              <input value={customInstructions} onChange={(e) => setCustomInstructions(e.target.value)} placeholder="e.g. Mention WhatsApp booking, custom domain, mobile speed..." className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
            </div>
          </div>
        </div>

        <button className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Save Profile & AI Settings</button>
      </form>

      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <h3 className="text-sm font-semibold">Portfolio</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <input value={pfTitle} onChange={(e) => setPfTitle(e.target.value)} placeholder="Project title" className="flex-1 px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <input value={pfDesc} onChange={(e) => setPfDesc(e.target.value)} placeholder="Short description" className="flex-1 px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
          <button
            onClick={() => {
              if (!pfTitle.trim()) return;
              freelancerService.addPortfolioItem(fp.id, { title: pfTitle, description: pfDesc, tags: ['Web'] });
              setPfTitle('');
              setPfDesc('');
              toast('Portfolio item added', 'success');
            }}
            className="flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#241E19] hover:bg-[#332A22] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {fp.portfolio.map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-[#201B16] border border-[#2B241D] flex justify-between gap-2">
              <div>
                <div className="text-xs font-semibold">{p.title}</div>
                <div className="text-[11px] text-[#8C7F73]">{p.description}</div>
              </div>
              <button onClick={() => freelancerService.removePortfolioItem(fp.id, p.id)} className="text-[#8C7F73] hover:text-red-300 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Reviews ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="text-xs text-[#8C7F73]">No customer reviews yet. Complete a marketplace project to earn your first review!</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-3.5 rounded-xl bg-[#201B16] border border-[#2B241D]">
              <RatingStars rating={r.rating} />
              <p className="text-xs text-[#C4B5A5] mt-1">{r.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Briefcase, Send, MessageSquare, FolderKanban, Plus, Trash2, CheckCircle2, ExternalLink } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { requirementService, proposalService, projectService, reviewService, messageService } from '../../services/marketplaceServices.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { crmService } from '../../services/crmService.ts';
import type { MilestoneDraft } from '../../types/index.ts';
import { Badge, EmptyState, Modal, RatingStars, StatCard, formatMoney } from '../../components/ui/index.tsx';
import { BuildWorkspaceTabs } from './workspaceTabs.tsx';

export const FreelancerMarketplacePage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fpId = session!.freelancerProfile!.id;
  const [tab, setTab] = useState<'requests' | 'proposals' | 'messages'>('requests');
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

  const reqs = requirementService.listForFreelancer(fpId);
  const myProposals = proposalService.listForFreelancer(fpId);
  const convs = db.conversations.filter((c) => c.freelancerId === fpId);
  const activeConv = convs.find((c) => c.id === activeConvId) || convs[0];
  const convMsgs = activeConv ? db.messages.filter((m) => m.conversationId === activeConv.id) : [];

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
          ['requests', `Customer Requests (${reqs.length})`, Briefcase],
          ['proposals', `My Proposals (${myProposals.length})`, Send],
          ['messages', `Messages (${convs.length})`, MessageSquare],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === id ? 'bg-[#E07A5F] text-[#12100E]' : 'bg-[#181512] text-[#9E9084] border border-[#2B241D]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="space-y-3">
          {reqs.length === 0 ? (
            <EmptyState icon={<Briefcase className="w-5 h-5" />} title="No customer requests yet" description="Requirements posted in the Customer Portal will appear here." />
          ) : (
            reqs.map((r) => {
              const cust = db.customers.find((c) => c.id === r.customerId);
              const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
              const already = myProposals.some((p) => p.requirementId === r.id && p.status !== 'WITHDRAWN');
              return (
                <div key={r.id} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">{r.title}</h3>
                        <Badge tone={r.visibility === 'INVITED' ? 'accent' : 'info'}>{r.visibility}</Badge>
                        <Badge tone={r.status === 'OPEN' ? 'success' : 'neutral'}>{r.status}</Badge>
                      </div>
                      <div className="text-[11px] text-[#8C7F73] mt-0.5">{cust?.companyName || cu?.name || 'Customer'} · {r.category} · Due {r.deadline}</div>
                    </div>
                    <div className="text-sm font-mono font-bold text-[#E07A5F]">{formatMoney(r.budgetMin, r.currency)} – {formatMoney(r.budgetMax, r.currency)}</div>
                  </div>
                  <p className="text-xs text-[#C4B5A5] leading-relaxed">{r.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#241E19]">
                    <div className="flex flex-wrap gap-1.5">{r.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>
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
            })
          )}
        </div>
      )}

      {tab === 'proposals' && (
        <div className="space-y-3">
          {myProposals.length === 0 ? (
            <EmptyState icon={<Send className="w-5 h-5" />} title="No proposals submitted yet" description="Browse Customer Requests and submit your first proposal." />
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

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await freelancerService.updateProfile(fp.id, {
      headline,
      bio,
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      hourlyRate: Number(rate) || fp.hourlyRate,
      location,
      availability,
    });
    toast('Profile updated', 'success');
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
        <button className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Save Profile</button>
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

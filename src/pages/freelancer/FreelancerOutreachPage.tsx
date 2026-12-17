import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Send, Clock } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo.tsx';
import confetti from 'canvas-confetti';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService } from '../../services/leadService.ts';
import { outreachService } from '../../services/outreachService.ts';
import { demoService } from '../../services/demoService.ts';
import { crmService } from '../../services/crmService.ts';
import { adminService } from '../../services/adminService.ts';
import { messageService } from '../../services/marketplaceServices.ts';
import { aiAssistantService } from '../../services/aiAssistantService.ts';
import { WebsiteLibraryView } from '../../components/WebsiteLibraryView.tsx';
import { WebsitePreviewWorkspace } from '../../components/WebsitePreviewWorkspace.tsx';
import { TemplateComparisonModal } from '../../components/TemplateComparisonModal.tsx';
import { ClientDemoPresentationModal } from '../../components/ClientDemoPresentationModal.tsx';
import { ResponsiveAuditModal } from '../../components/ResponsiveAuditModal.tsx';
import { ClientsBillingView } from '../../components/ClientsBillingView.tsx';
import { InvoiceModal } from '../../components/InvoiceModal.tsx';
import { ConversationsWorkspace, type CustomerChatThread, type ShareableWorkItem } from '../../components/ConversationsWorkspace.tsx';
import { SettingsView } from '../../components/SettingsView.tsx';
import type { Invoice, LibraryWebsite, TemplateStatus } from '../../types/index.ts';
import { Badge, EmptyState, StatCard, formatMoney } from '../../components/ui/index.tsx';
import { BuildWorkspaceTabs, MoneyWorkspaceTabs } from './workspaceTabs.tsx';

export const FreelancerOutreachPage: React.FC = () => {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { toast } = useToast();
  useDb();
  const fpId = session!.freelancerProfile!.id;
  const leads = leadService.listForFreelancer(fpId);
  const active = leads.find((l) => l.business.id === leadId) || leads[0];

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setSubject(active?.business.pitch?.subject || '');
    setBody(active?.business.pitch?.body || '');
  }, [active?.business.id, active?.business.pitch?.subject, active?.business.pitch?.body]);

  if (!active) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <EmptyState title="No leads to contact" description="Discover and select a business first." action={<button onClick={() => navigate('/f/discover')} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Find Businesses</button>} />
      </div>
    );
  }

  const pitchStatus = active.business.pitch?.status || 'NONE';

  const handleDraft = async () => {
    setDrafting(true);
    try {
      const p = await outreachService.draftPitch(active.business.id, session!.user.name);
      setSubject(p.subject);
      setBody(p.body);
      toast('Personalized draft created (requires approval before sending)', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setDrafting(false);
    }
  };

  const handleApprove = () => {
    outreachService.saveDraft(active.business.id, subject, body);
    outreachService.approvePitch(active.business.id);
    toast('Outreach approved — ready to send', 'success');
  };

  const handleSend = async () => {
    setSending(true);
    try {
      await outreachService.sendPitch(active.business.id, subject, body);
      toast('Mock email sent and logged to conversation history!', 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const handleFollowUp = () => {
    outreachService.scheduleFollowUp(
      active.business.id,
      3,
      `Following up: ${active.business.name}`,
      `Hi,\n\nJust checking if you had a chance to view the website preview I shared.\n\nBest,\n${session!.user.name}`
    );
    toast('Follow-up added to Inbox queue', 'success');
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
      <div className="rounded-xl bg-[#201A14] border border-[#E07A5F]/30 px-4 py-2.5 text-xs text-[#E5D7C3]">
        <strong>Approval required:</strong> AI/mock drafts never send automatically. Edit, click <strong>Approve</strong>, then <strong>Send</strong>. (Simulated — no real email is sent.)
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select value={active.business.id} onChange={(e) => navigate(`/f/outreach/${e.target.value}`)} className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs font-medium">
          {leads.map((l) => (
            <option key={l.business.id} value={l.business.id}>{l.business.name} ({l.business.status})</option>
          ))}
        </select>
        <Badge tone={pitchStatus === 'SENT' ? 'success' : pitchStatus === 'APPROVED' ? 'info' : 'warning'}>
          Status: {pitchStatus}
        </Badge>
      </div>

      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold">To: {active.business.email || active.business.name}</div>
            <div className="text-[11px] text-[#8C7F73]">{active.business.category} · {active.business.location}</div>
          </div>
          <button onClick={handleDraft} disabled={drafting} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241E19] hover:bg-[#332A22] text-xs font-medium cursor-pointer disabled:opacity-60">
            <BrandLogo className="w-4 h-4" /> {drafting ? 'Drafting...' : 'Generate Draft'}
          </button>
        </div>

        <div>
          <label className="block text-[11px] text-[#8C7F73] mb-1">Subject</label>
          <input
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              outreachService.saveDraft(active.business.id, e.target.value, body);
            }}
            className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
            placeholder="Email subject line..."
          />
        </div>
        <div>
          <label className="block text-[11px] text-[#8C7F73] mb-1">Message Body</label>
          <textarea
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              outreachService.saveDraft(active.business.id, subject, e.target.value);
            }}
            rows={8}
            className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs leading-relaxed"
            placeholder="Generate a draft or write your personalized outreach message..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#241E19]">
          <button onClick={handleFollowUp} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#241E19] text-xs text-[#C4B5A5] cursor-pointer">
            <Clock className="w-3.5 h-3.5" /> Schedule Follow-up
          </button>
          <div className="flex gap-2">
            <button onClick={handleApprove} disabled={!subject.trim() || !body.trim()} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#63B3ED]/20 text-[#63B3ED] border border-[#63B3ED]/40 text-xs font-semibold cursor-pointer disabled:opacity-40">
              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
            </button>
            <button onClick={handleSend} disabled={sending || pitchStatus !== 'APPROVED'} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-40" title={pitchStatus !== 'APPROVED' ? 'Approve first' : 'Send'}>
              <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </div>
      </div>

      {/* Conversation history */}
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Conversation History</h3>
        {(active.business.conversations || []).length === 0 ? (
          <p className="text-xs text-[#8C7F73]">No messages sent or received yet.</p>
        ) : (
          <div className="space-y-2">
            {(active.business.conversations || []).map((c) => (
              <div key={c.id} className={`p-3 rounded-xl text-xs whitespace-pre-wrap ${c.sender === 'agency' ? 'bg-[#261E18] border border-[#E07A5F]/20' : 'bg-[#201B16] border border-[#2B241D]'}`}>
                <div className="text-[10px] font-mono uppercase text-[#8C7F73] mb-1">{c.sender} · {new Date(c.timestamp).toLocaleString()}</div>
                {c.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ----- Wrappers preserving existing Freelancer components via services ----- */

export const FreelancerLibraryPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<LibraryWebsite | null>(null);
  const [compare, setCompare] = useState<LibraryWebsite[] | null>(null);
  const [present, setPresent] = useState<LibraryWebsite | null>(null);
  const [audit, setAudit] = useState<LibraryWebsite | null>(null);

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <BuildWorkspaceTabs />
      <WebsiteLibraryView
        websites={db.libraryWebsites}
        components={db.reusableComponents}
        designSystems={db.designSystems}
        knowledgeItems={db.knowledgeItems}
        onOpenPreview={setPreview}
        onOpenDemoPresentation={setPresent}
        onUseAsStartingPoint={async (tpl) => {
          await demoService.cloneLibraryTemplate(tpl);
          toast(`Cloned "${tpl.name}" into your library`, 'success');
        }}
        onToggleFavorite={(id) => demoService.toggleFavorite(id)}
        onUpdateStatus={(id, st: TemplateStatus) => {
          demoService.updateLibraryStatus(id, st);
          toast(`Status updated to ${st}`, 'success');
        }}
        onOpenCompareModal={setCompare}
        onOpenResponsiveAudit={setAudit}
      />
      {preview && (
        <WebsitePreviewWorkspace
          website={preview}
          onClose={() => setPreview(null)}
          onEditInStudio={() => {
            setPreview(null);
            navigate('/f/studio');
          }}
        />
      )}
      {compare && (
        <TemplateComparisonModal
          templates={compare}
          onClose={() => setCompare(null)}
          onSelectStartingPoint={async (t) => {
            setCompare(null);
            await demoService.cloneLibraryTemplate(t);
            toast(`Cloned "${t.name}"`, 'success');
          }}
        />
      )}
      {present && (
        <ClientDemoPresentationModal
          website={present}
          onClose={() => setPresent(null)}
          onSubmitFeedback={async (id, fb) => {
            const updated = await demoService.submitLibraryFeedback(id, fb);
            setPresent(updated);
            toast(`Saved revision v${updated.version}`, 'success');
          }}
          onDeployLive={() => {
            setPresent((p) => (p ? { ...p, status: 'PUBLISHED' } : null));
            toast('Marked as published (mock)', 'success');
          }}
        />
      )}
      {audit && (
        <ResponsiveAuditModal
          website={audit}
          onClose={() => setAudit(null)}
          onAutoFixApplied={() => toast('Audit check complete', 'success')}
        />
      )}
    </div>
  );
};

export const FreelancerClientsPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const myBusinesses = leadService.listForFreelancer(fpId).map((l) => l.business);
  const myIds = new Set(myBusinesses.map((b) => b.id));
  const myInvoices = db.invoices.filter((i) => myIds.has(i.businessId));
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [params] = useSearchParams();
  const section = params.get('section') === 'clients' ? 'clients' : params.get('section') === 'earnings' ? 'earnings' : 'invoices';
  const summary = crmService.getEarningsSummary(fpId);
  const [earnPage, setEarnPage] = useState(1);
  const earnRows = summary.invoices;
  const earnPages = Math.max(1, Math.ceil(earnRows.length / 10));
  const earnSlice = earnRows.slice((Math.min(earnPage, earnPages) - 1) * 10, Math.min(earnPage, earnPages) * 10);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Collected" value={formatMoney(summary.totalPaid, 'PKR')} />
        <StatCard label="Pending" value={formatMoney(summary.totalPending, 'PKR')} />
        <StatCard label="Client invoices" value={formatMoney(summary.externalPaid, 'PKR')} sub={`${summary.invoices.length} invoices`} />
        <StatCard label="Project milestones" value={formatMoney(summary.marketPaid, 'PKR')} sub={`${summary.projects.length} projects`} />
      </div>
      <MoneyWorkspaceTabs />
      {section !== 'earnings' && (
      <ClientsBillingView
        part={section}
        businesses={myBusinesses}
        invoices={myInvoices}
        settings={db.settings}
        onOpenInvoice={setActiveInvoice}
        onCreateNewInvoice={async (biz) => {
          const price = db.settings.defaultCurrency === 'PKR' ? 140000 : 500;
          const inv = await crmService.convertToClient(biz, price, db.settings.defaultCurrency);
          setActiveInvoice(inv);
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
          toast(`${biz.name} converted to client & invoice created`, 'success');
        }}
        onViewSite={(biz) => navigate(`/f/studio/${biz.id}`)}
      />
      )}
      {section === 'earnings' && (
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
          <h3 className="text-sm font-semibold">Earnings by invoice</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs text-[#C4B5A5]">
            <div className="rounded-xl bg-[#201B16] p-3">External paid {formatMoney(summary.externalPaid, 'PKR')} · pending {formatMoney(summary.externalPending, 'PKR')}</div>
            <div className="rounded-xl bg-[#201B16] p-3">Marketplace paid {formatMoney(summary.marketPaid, 'PKR')} · pending {formatMoney(summary.marketPending, 'PKR')}</div>
          </div>
          {earnSlice.length === 0 ? (
            <p className="text-xs text-[#8C7F73]">No invoices yet.</p>
          ) : (
            earnSlice.map((inv) => (
              <button key={inv.id} type="button" onClick={() => setActiveInvoice(inv)} className="w-full flex items-center justify-between p-3 rounded-xl bg-[#201B16] text-xs cursor-pointer text-left">
                <span>{inv.invoiceNumber} · {inv.clientName}</span>
                <span className="flex items-center gap-2"><Badge tone={inv.status === 'PAID' ? 'success' : 'warning'}>{inv.status}</Badge><span className="font-mono font-bold">{formatMoney(inv.total, inv.currency)}</span></span>
              </button>
            ))
          )}
          {earnPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#8C7F73]">
              <span>Page {Math.min(earnPage, earnPages)} of {earnPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={earnPage <= 1} onClick={() => setEarnPage((p) => Math.max(1, p - 1))} className="px-2 py-1 rounded border border-[#332A22] cursor-pointer disabled:opacity-40">Previous</button>
                <button type="button" disabled={earnPage >= earnPages} onClick={() => setEarnPage((p) => p + 1)} className="px-2 py-1 rounded border border-[#332A22] cursor-pointer disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
      {activeInvoice && (
        <InvoiceModal
          invoice={activeInvoice}
          onClose={() => setActiveInvoice(null)}
          onMarkPaid={(id) => {
            crmService.markInvoicePaid(id);
            setActiveInvoice((p) => (p ? { ...p, status: 'PAID' } : null));
            toast('Invoice marked as paid', 'success');
          }}
        />
      )}
    </div>
  );
};

export const FreelancerInboxPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const myBusinesses = leadService.listForFreelancer(fpId).map((l) => l.business);
  const myIds = new Set(myBusinesses.map((b) => b.id));
  const followUps = db.followUps.filter((f) => myIds.has(f.businessId));

  const customerThreads: CustomerChatThread[] = db.conversations
    .filter((c) => c.freelancerId === fpId)
    .map((conversation) => {
      const cust = db.customers.find((x) => x.id === conversation.customerId);
      const user = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
      const messages = db.messages.filter((m) => m.conversationId === conversation.id);
      return {
        conversation,
        customerName: user?.name || cust?.companyName || 'Customer',
        customerEmail: user?.email,
        avatarColor: user?.avatarColor,
        messages,
      };
    });

  const myFreelancer = db.freelancers.find((f) => f.id === fpId);
  const shareableWork: ShareableWorkItem[] = [
    ...(myFreelancer?.portfolio || []).map((p) => ({
      id: `pf:${p.id}`,
      title: p.title,
      subtitle: p.description,
      url: p.demoSlug ? `/demo/${p.demoSlug}` : p.url || `/dev/${myFreelancer?.username || 'anas-khan'}`,
      thumbnailUrl: p.imageUrl,
      source: 'Portfolio' as const,
    })),
    ...db.demos
      .filter((d) => d.freelancerId === fpId && d.status !== 'UNPUBLISHED')
      .map((d) => {
        const biz = db.businesses.find((b) => b.id === d.businessId);
        return {
          id: `demo:${d.id}`,
          title: biz?.name || d.slug,
          subtitle: biz ? `${biz.category} · ${biz.city}` : `/demo/${d.slug}`,
          url: `/demo/${d.slug}`,
          source: 'Demo' as const,
        };
      }),
    ...db.libraryWebsites.slice(0, 6).map((w) => ({
      id: `lib:${w.id}`,
      title: w.name,
      subtitle: `${w.industry} template`,
      url: w.previewUrl?.startsWith('/demo/') ? w.previewUrl : `/demo/${w.id}`,
      thumbnailUrl: w.thumbnailUrl,
      source: 'Template' as const,
    })),
  ];

  return (
    <ConversationsWorkspace
      currentUserId={session!.user.id}
      currentUserName={session!.user.name}
      freelancerId={fpId}
      businesses={myBusinesses}
      customerThreads={customerThreads}
      followUps={followUps}
      aiChatStates={db.aiChatStates || {}}
      shareableWork={shareableWork}
      onSendLeadReply={(bizId, text, attachments) => {
        aiAssistantService.onHumanFreelancerMessage(`lead:${bizId}`);
        outreachService.sendReply(bizId, text, attachments);
        toast(attachments?.length ? 'Sent with attachment' : 'Message sent', 'success');
      }}
      onSendCustomerMessage={(conversationId, text, attachments) => {
        messageService.sendMessage(conversationId, session!.user.id, text, attachments);
      }}
      onToggleAiForThread={(threadId, enable) => {
        if (enable) {
          aiAssistantService.enableAiForThread(threadId, fpId);
          toast('Chat handed over to your AI Assistant (continues running in background if you switch chats)', 'success');
        } else {
          aiAssistantService.disableAiForThread(threadId);
          toast('You took over this chat manually', 'info');
        }
      }}
      onSimulateClientReply={(threadId) => {
        aiAssistantService.simulateIncomingClientMessage(threadId);
      }}
      onVisibleThreadChange={(threadId) => {
        aiAssistantService.setVisibleThread(threadId);
      }}
      onFollowUpAction={(id, action, body) => {
        outreachService.followUpAction(id, action, body);
        toast(`Follow-up ${action}d`, 'info');
      }}
      onViewLeadDemo={(biz) => {
        const slug = biz.website?.slug || biz.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        window.open(`${window.location.origin}/demo/${slug}`, '_blank');
      }}
      onOpenLeadDetails={(biz) => navigate(`/f/leads/${biz.id}`)}
      onOpenProfileAiSettings={() => navigate('/f/profile')}
    />
  );
};

export const FreelancerSettingsPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  const w = db.scoringWeights;

  const setWeight = (k: keyof typeof w, v: number) => {
    adminService.updateScoringWeights({ ...w, [k]: v });
  };

  return (
    <div className="space-y-6 pb-10">
      <SettingsView
        settings={db.settings}
        onUpdateSettings={(patch) => {
          crmService.updateSettings(patch);
          toast('Settings saved', 'success');
        }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
          <h3 className="text-sm font-semibold">Digital Opportunity Score Weights</h3>
          <p className="text-xs text-[#8C7F73]">Adjust how discovered businesses are prioritized. Changes update scores immediately.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {(Object.keys(w) as Array<keyof typeof w>).map((k) => (
              <label key={k} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="capitalize text-[#C4B5A5]">{k.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-mono text-[#E07A5F]">{w[k]}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={w[k]}
                  onChange={(e) => setWeight(k, Number(e.target.value))}
                  className="w-full accent-[#E07A5F]"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

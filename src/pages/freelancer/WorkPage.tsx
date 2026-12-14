import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { projectService } from '../../services/marketplaceServices.ts';
import { pointsService } from '../../services/pointsService.ts';
import { customerLabel, projectOrigin } from '../../services/workService.ts';
import { billingTotals, deskService, projectLabel } from '../../services/deskService.ts';
import { formatMoney, Modal } from '../../components/ui/index.tsx';
import type { Invoice, Project } from '../../types/index.ts';
import { pageWrap, fieldCls, primaryBtn, quietBtn, Pager, PAGE_SIZE } from './shared.tsx';

type Tab = 'projects' | 'billing';

export const WorkInboxPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fp = session!.freelancerProfile!;
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'billing' ? 'billing' : 'projects';
  const projectId = params.get('project');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Invoice | null>(null);
  const [creating, setCreating] = useState(false);
  const [billPage, setBillPage] = useState(1);
  const [draft, setDraft] = useState({ client: '', email: '', description: 'Website milestone', total: 25000 });
  const [piece, setPiece] = useState({ url: '', summary: '' });

  const projects = db.projects.filter((p) => p.freelancerId === fp.id);
  const selected = projects.find((p) => p.id === projectId) || null;
  const req = selected ? db.requirements.find((r) => r.id === selected.requirementId) : undefined;
  const totals = billingTotals(fp.id);
  const invoices = totals.rows;
  const pages = Math.max(1, Math.ceil(invoices.length / PAGE_SIZE));
  const safe = Math.min(billPage, pages);
  const invoiceSlice = invoices.slice((safe - 1) * PAGE_SIZE, safe * PAGE_SIZE);
  const alreadyPorted = selected ? db.portfolio.some((p) => p.projectId === selected.id) : false;

  const setTab = (next: Tab) => {
    const q = new URLSearchParams(params);
    if (next === 'billing') q.set('tab', 'billing');
    else q.delete('tab');
    setParams(q);
  };

  const onMilestone = async (project: Project, milestoneId: string, status: 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED') => {
    setBusy(true);
    try {
      await projectService.updateMilestone(project.id, milestoneId, status);
      if (status === 'APPROVED') {
        const ms = project.milestones.find((m) => m.id === milestoneId);
        const pts = pointsService.award(fp.id, 'COMPLETE_MILESTONE', `Client approved ${ms?.title || 'a milestone'}`, `ms:${milestoneId}`);
        toast(pts ? `Approval recorded · +${pts} pts` : 'Approval already recorded', 'success');
      } else {
        toast(status === 'SUBMITTED' ? 'Marked in review' : 'Milestone started', 'info');
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not update the milestone', 'error');
    } finally {
      setBusy(false);
    }
  };

  const complete = async (project: Project) => {
    setBusy(true);
    try {
      await projectService.completeProject(project.id);
      const pts = pointsService.award(fp.id, 'COMPLETE_PROJECT', `Completed ${project.title}`, `done:${project.id}`);
      setPiece({ url: '', summary: `${project.title} for ${customerLabel(project.customerId)}.` });
      toast(pts ? `Completed · +${pts} pts` : 'Completed', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not complete', 'error');
    } finally {
      setBusy(false);
    }
  };

  const publishPiece = (project: Project) => {
    if (!piece.url.trim()) {
      toast('Paste the live link first', 'error');
      return;
    }
    const created = deskService.addPortfolio({
      freelancerId: fp.id,
      projectId: project.id,
      title: project.title,
      client: customerLabel(project.customerId),
      category: req?.category || 'Website',
      summary: piece.summary.trim() || project.title,
      liveUrl: piece.url.trim(),
      templateId: db.chats.find((c) => c.projectId === project.id)?.templateId,
      stack: ['React'],
      featured: false,
      hidden: false,
    });
    const pts = pointsService.award(fp.id, 'PUBLISH_PORTFOLIO', `Published ${created.title}`, `port:${created.id}`);
    toast(pts ? `On your portfolio · +${pts} pts` : 'On your portfolio', 'success');
  };

  const createBill = () => {
    if (!draft.client.trim() || draft.total <= 0) {
      toast('Client and amount are required', 'error');
      return;
    }
    const inv = deskService.createInvoice({
      freelancerId: fp.id,
      clientName: draft.client.trim(),
      clientEmail: draft.email.trim(),
      clientAddress: 'Islamabad',
      description: draft.description.trim() || 'Website work',
      total: Math.round(draft.total),
      projectId: selected?.id,
    });
    setCreating(false);
    setPreview(inv);
    toast(`${inv.invoiceNumber} sent`, 'success');
  };

  const pay = (inv: Invoice) => {
    deskService.markInvoicePaid(inv.id);
    const pts = pointsService.award(fp.id, 'INVOICE_PAID', `${inv.clientName} paid ${inv.invoiceNumber}`, `paid:${inv.id}`);
    toast(pts ? `Marked paid · +${pts} pts` : 'Marked paid', 'success');
    setPreview(null);
  };

  return (
    <div className={pageWrap}>
      <div className="flex items-end justify-between gap-3 mb-4">
        <h2 className="font-serif text-2xl">Projects & billing</h2>
        <div className="flex gap-4 text-[12px]">
          <button type="button" onClick={() => setTab('projects')} className={`cursor-pointer pb-0.5 ${tab === 'projects' ? 'text-[#F4EDE4] border-b border-[#F3EADF]' : 'text-[#8D8176]'}`}>Projects</button>
          <button type="button" onClick={() => setTab('billing')} className={`cursor-pointer pb-0.5 ${tab === 'billing' ? 'text-[#F4EDE4] border-b border-[#F3EADF]' : 'text-[#8D8176]'}`}>Billing</button>
        </div>
      </div>

      {tab === 'projects' && (
        <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] border border-[#2C2622] min-h-[28rem]">
          <div className="border-b lg:border-b-0 lg:border-r border-[#2C2622]">
            {projects.length === 0 && <p className="px-3 py-6 text-[13px] text-[#8D8176]">No projects yet.</p>}
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setParams({ project: p.id })}
                className={`w-full text-left px-3 py-3 border-t border-[#2C2622] first:border-t-0 cursor-pointer ${p.id === projectId ? 'bg-[#181512]' : 'hover:bg-[#161310]'}`}
              >
                <div className="text-[13px]">{p.title}</div>
                <div className="text-[12px] text-[#8D8176] mt-0.5">
                  {projectLabel(p.status, p.phase)} · {formatMoney(p.price, p.currency)}
                </div>
              </button>
            ))}
          </div>
          <div className="p-4 sm:p-5">
            {!selected && <p className="text-[13px] text-[#8D8176]">Select a project.</p>}
            {selected && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl">{selected.title}</h3>
                    <p className="text-[12px] text-[#8D8176] mt-1">
                      {customerLabel(selected.customerId)} · {projectOrigin(selected.requirementId)} · {formatMoney(selected.price, selected.currency)}
                    </p>
                  </div>
                  <span className="text-[12px] text-[#C4B5A5]">{projectLabel(selected.status, selected.phase)}</span>
                </div>
                {req && (
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mb-1">Requirements</h4>
                    <p className="text-[13px] text-[#E7DCCB] whitespace-pre-wrap leading-relaxed">{req.description}</p>
                  </div>
                )}
                <div className="border border-[#2C2622] divide-y divide-[#2C2622]">
                  {selected.milestones.map((m) => (
                    <div key={m.id} className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[13px]">{m.title}</div>
                        <div className="text-[12px] text-[#8D8176]">
                          {formatMoney(m.amount, selected.currency)} · due {m.dueDate} · {m.status.replaceAll('_', ' ').toLowerCase()}
                        </div>
                      </div>
                      {selected.status === 'ACTIVE' && (
                        <div className="flex gap-2">
                          {(m.status === 'PENDING' || m.status === 'CHANGES_REQUESTED') && (
                            <button type="button" disabled={busy} className={quietBtn} onClick={() => onMilestone(selected, m.id, 'IN_PROGRESS')}>Start</button>
                          )}
                          {m.status === 'IN_PROGRESS' && (
                            <button type="button" disabled={busy} className={quietBtn} onClick={() => onMilestone(selected, m.id, 'SUBMITTED')}>Send to review</button>
                          )}
                          {(m.status === 'IN_PROGRESS' || m.status === 'SUBMITTED') && (
                            <button type="button" disabled={busy} className={primaryBtn} onClick={() => onMilestone(selected, m.id, 'APPROVED')}>Record approval</button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {selected.status === 'ACTIVE' && (
                  <button type="button" disabled={busy} className={primaryBtn} onClick={() => complete(selected)}>Mark completed</button>
                )}
                {selected.status === 'COMPLETED' && !alreadyPorted && (
                  <div className="border border-[#2C2622] p-3 space-y-2">
                    <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">Add to portfolio</div>
                    <p className="text-[13px]">{selected.title} · {customerLabel(selected.customerId)} · {req?.category || 'Website'}</p>
                    <input className={fieldCls} placeholder="Live URL" value={piece.url} onChange={(e) => setPiece({ ...piece, url: e.target.value })} />
                    <input className={fieldCls} placeholder="One-line summary" value={piece.summary} onChange={(e) => setPiece({ ...piece, summary: e.target.value })} />
                    <button type="button" className={primaryBtn} onClick={() => publishPiece(selected)}>Publish</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div>
          <div className="grid grid-cols-3 border border-[#2C2622] mb-4">
            <div className="px-4 py-3 border-r border-[#2C2622]">
              <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Paid</div>
              <div className="font-serif text-xl mt-1 tabular-nums">{formatMoney(totals.paid)}</div>
            </div>
            <div className="px-4 py-3 border-r border-[#2C2622]">
              <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Pending</div>
              <div className="font-serif text-xl mt-1 tabular-nums">{formatMoney(totals.pending)}</div>
            </div>
            <div className="px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Overdue</div>
              <div className="font-serif text-xl mt-1 tabular-nums">{formatMoney(totals.overdue)}</div>
            </div>
          </div>
          <div className="flex justify-end mb-3">
            <button type="button" className={primaryBtn} onClick={() => setCreating(true)}>New invoice</button>
          </div>
          <div className="border border-[#2C2622] overflow-x-auto">
            <table className="w-full text-left text-[13px] min-w-[640px]">
              <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
                <tr className="border-b border-[#2C2622]">
                  <th className="px-3 py-2 font-medium">Invoice</th>
                  <th className="px-3 py-2 font-medium">Client</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoiceSlice.map((inv) => (
                  <tr key={inv.id} className="border-t border-[#2C2622]">
                    <td className="px-3 py-2.5">
                      <button type="button" className="cursor-pointer hover:text-white" onClick={() => setPreview(inv)}>{inv.invoiceNumber}</button>
                      <div className="text-[12px] text-[#8D8176]">Due {inv.dueDate}</div>
                    </td>
                    <td className="px-3 py-2.5">{inv.clientName}</td>
                    <td className="px-3 py-2.5 text-[#C4B5A5]">{inv.status === 'SENT' ? 'Pending' : inv.status === 'PAID' ? 'Paid' : inv.status === 'OVERDUE' ? 'Overdue' : inv.status}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{formatMoney(inv.total, inv.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pager page={safe} pages={pages} onChange={setBillPage} />
          </div>
        </div>
      )}

      {creating && (
        <Modal title="New invoice" onClose={() => setCreating(false)}>
          <div className="space-y-2">
            <input className={fieldCls} placeholder="Client" value={draft.client} onChange={(e) => setDraft({ ...draft, client: e.target.value })} />
            <input className={fieldCls} placeholder="Email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            <input className={fieldCls} placeholder="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            <input className={fieldCls} type="number" min={1000} value={draft.total} onChange={(e) => setDraft({ ...draft, total: Number(e.target.value) })} />
            <button type="button" className={primaryBtn} onClick={createBill}>Send invoice</button>
          </div>
        </Modal>
      )}

      {preview && (
        <Modal title={preview.invoiceNumber} onClose={() => setPreview(null)}>
          <div className="space-y-3 text-[13px]">
            <div className="flex justify-between"><span className="text-[#8D8176]">Client</span><span>{preview.clientName}</span></div>
            <div className="flex justify-between"><span className="text-[#8D8176]">Due</span><span>{preview.dueDate}</span></div>
            {preview.items.map((item) => (
              <div key={item.description} className="flex justify-between border-t border-[#2C2622] pt-2">
                <span>{item.description}</span>
                <span className="tabular-nums">{formatMoney(item.amount, preview.currency)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold"><span>Total</span><span>{formatMoney(preview.total, preview.currency)}</span></div>
            {preview.status !== 'PAID' && (
              <button type="button" className={primaryBtn} onClick={() => pay(preview)}>Mark paid</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

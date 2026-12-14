import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { demoService } from '../../services/demoService.ts';
import { deskService } from '../../services/deskService.ts';
import { DEMO_TEMPLATES, suggestTemplate, templateName } from '../../data/demoTemplates.ts';
import { outreachService } from '../../services/outreachService.ts';
import { pointsService } from '../../services/pointsService.ts';
import { workService } from '../../services/workService.ts';
import type { EnrichedLead } from '../../services/leadService.ts';
import type { Demo, OutreachChannel, WebsiteSection } from '../../types/index.ts';
import { useScoutDesk } from './useScoutDesk.ts';
import {
  pageWrap, fieldCls, primaryBtn, quietBtn, websiteLabel, CHANNEL_LABEL, ago, Pager, PAGE_SIZE,
} from './shared.tsx';

type Filter = 'ALL' | 'APPROVE' | 'SEND' | 'WAITING' | 'WARM';

function outreachState(lead: EnrichedLead, demo?: Demo): string {
  if (lead.business.status === 'CONVERTED') return 'In a project';
  if (lead.business.status === 'RESPONDED') return 'Interested';
  if (lead.business.pitch?.status === 'SENT' || lead.business.status === 'OUTREACH_SENT') return 'Sent';
  if (demo?.status === 'DRAFT') return 'Demo to approve';
  if (demo?.status === 'PUBLISHED' && lead.business.pitch?.status === 'APPROVED') return 'Ready to send';
  if (demo?.status === 'PUBLISHED') return 'Message in draft';
  if (!demo) return 'No demo';
  return demo.status;
}

function DemoBlocks({ sections }: { sections: WebsiteSection[] }) {
  return (
    <div className="border border-[#2C2622] bg-[#0E0C0B]">
      {sections.map((s) => (
        <div key={s.id} className="px-4 py-3 border-t border-[#2C2622] first:border-t-0">
          {s.subtitle && <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">{s.subtitle}</div>}
          {s.title && <div className="font-serif text-lg text-[#F4EDE4] mt-0.5">{s.title}</div>}
          {s.content && <p className="text-[13px] text-[#C4B5A5] mt-1 leading-relaxed">{s.content}</p>}
          {s.items && (
            <ul className="mt-2 space-y-1.5">
              {s.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-3 text-[13px]">
                  <span>
                    <span className="text-[#F4EDE4]">{item.name}</span>
                    <span className="block text-[12px] text-[#8D8176]">{item.description}</span>
                  </span>
                  {item.price && <span className="tabular-nums text-[#E4C7A8] shrink-0">{item.price}</span>}
                </li>
              ))}
            </ul>
          )}
          {s.ctaText && <div className="mt-2 text-[12px] text-[#F3EADF]">{s.ctaText}</div>}
        </div>
      ))}
    </div>
  );
}

export const DemoOutreachPage: React.FC = () => {
  const { session } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const name = session!.user.name;
  const desk = useScoutDesk(fpId);
  const [params, setParams] = useSearchParams();
  const leadId = params.get('lead');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [channel, setChannel] = useState<OutreachChannel>('EMAIL');
  const [price, setPrice] = useState(85000);
  const [reply, setReply] = useState<'INTERESTED' | 'PRICING' | 'NOT_NOW'>('INTERESTED');
  const [templateId, setTemplateId] = useState('restaurant');

  const saved = desk.saved;
  const filtered = saved.filter((l) => {
    const demo = desk.demoByBusiness.get(l.business.id);
    const state = outreachState(l, demo);
    if (filter === 'APPROVE') return state === 'Demo to approve';
    if (filter === 'SEND') return state === 'Message in draft' || state === 'Ready to send';
    if (filter === 'WAITING') return state === 'Sent';
    if (filter === 'WARM') return state === 'Interested';
    return true;
  });

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const active = saved.find((l) => l.business.id === leadId) || null;
  const demo = active ? desk.demoByBusiness.get(active.business.id) : undefined;
  const version = demo?.versions[demo.versions.length - 1];
  const projectId = active ? desk.projects.find((p) => p.requirementId === `req-out-${active.business.id}`)?.id : undefined;

  useEffect(() => {
    if (!active) return;
    setSubject(active.business.pitch?.subject || `A page for ${active.business.name}`);
    setBody(active.business.pitch?.body || '');
    setChannel(active.business.pitch?.channel || (active.business.phone ? 'WHATSAPP' : 'EMAIL'));
    setPrice(active.business.clientProfile?.agreedPrice || 85000);
    setTemplateId(demo?.templateId || active.meta.templateId || suggestTemplate(active.business.category));
  }, [active?.business.id, active?.business.pitch?.status, active?.business.pitch?.body, active?.business.pitch?.channel, demo?.templateId, active?.meta.templateId]);

  const contact = useMemo(() => {
    if (!active) return '';
    if (channel === 'EMAIL') return active.business.email || 'No email on file';
    return active.business.phone;
  }, [active, channel]);

  const close = () => {
    const next = new URLSearchParams(params);
    next.delete('lead');
    setParams(next, { replace: true });
  };

  const open = (id: string) => setParams({ lead: id });

  const approveDemo = async () => {
    if (!active || !demo) return;
    setBusy(true);
    try {
      await demoService.publish(demo.id, demo.slug);
      const pts = pointsService.award(fpId, 'APPROVE_DEMO', `Approved the ${active.business.name} demo`, `approve:${active.business.id}`);
      toast(pts ? `Demo approved · +${pts} pts` : 'Demo approved', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not approve the demo', 'error');
    } finally {
      setBusy(false);
    }
  };

  const writeMessage = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const pitch = await outreachService.draftPitch(active.business.id, name, 'direct', channel);
      setSubject(pitch.subject);
      setBody(pitch.body);
      toast('Message drafted', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not draft', 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveMessage = () => {
    if (!active) return;
    outreachService.saveDraft(active.business.id, subject, body, channel);
    toast('Draft saved', 'info');
  };

  const send = async () => {
    if (!active) return;
    if (!demo || demo.status !== 'PUBLISHED') {
      toast('Approve the demo before sending it', 'error');
      return;
    }
    setBusy(true);
    try {
      outreachService.saveDraft(active.business.id, subject, body, channel);
      outreachService.approvePitch(active.business.id);
      await outreachService.sendPitch(active.business.id, subject, body);
      const via = CHANNEL_LABEL[channel];
      const pts = pointsService.award(fpId, 'SEND_OUTREACH', `${via} sent to ${active.business.name}`, `send:${active.business.id}`);
      deskService.syncOutreachChat(fpId, active.business.id, channel, body);
      toast(pts ? `${via} logged · +${pts} pts` : `${via} already logged`, 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not send', 'error');
    } finally {
      setBusy(false);
    }
  };

  const recordReply = async () => {
    if (!active) return;
    setBusy(true);
    try {
      await workService.logOwnerReply(active.business.id, reply);
      const pts =
        reply === 'INTERESTED'
          ? pointsService.award(fpId, 'INTERESTED_REPLY', `${active.business.name} replied interested`, `reply:${active.business.id}`)
          : 0;
      const copy =
        reply === 'INTERESTED'
          ? 'The demo is close. Can we talk this week about the domain?'
          : reply === 'PRICING'
            ? 'What would the full site cost?'
            : 'Not this month.';
      deskService.logOwnerOnChat(active.business.id, copy, reply !== 'NOT_NOW');
      toast(pts ? `Reply recorded · +${pts} pts` : 'Reply recorded', 'success');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not record the reply', 'error');
    } finally {
      setBusy(false);
    }
  };

  const startProject = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const id = await workService.openProjectFromLead(active.business.id, fpId, price);
      const pts = pointsService.award(fpId, 'START_PROJECT', `Opened ${active.business.name} as a project`, `project:${active.business.id}`);
      toast(pts ? `Project opened · +${pts} pts` : 'Project already open', 'success');
      navigate(`/f/work?project=${id}`);
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not open the project', 'error');
    } finally {
      setBusy(false);
    }
  };

  const filters: Array<{ id: Filter; label: string }> = [
    { id: 'ALL', label: 'All saved' },
    { id: 'APPROVE', label: 'To approve' },
    { id: 'SEND', label: 'To send' },
    { id: 'WAITING', label: 'Waiting' },
    { id: 'WARM', label: 'Interested' },
  ];

  return (
    <div className={pageWrap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-2xl">Demo & outreach</h2>
          <p className="text-[12px] text-[#8D8176] mt-1">{saved.length} saved leads</p>
        </div>
        <div className="flex flex-wrap gap-3 text-[12px]">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`cursor-pointer pb-0.5 ${filter === f.id ? 'text-[#F4EDE4] border-b border-[#F3EADF]' : 'text-[#8D8176]'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border border-[#2C2622] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
            <tr className="border-b border-[#2C2622]">
              <th className="px-3 py-2 font-medium">Business</th>
              <th className="px-3 py-2 font-medium">Website</th>
              <th className="px-3 py-2 font-medium">Demo</th>
              <th className="px-3 py-2 font-medium">Outreach</th>
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-8 text-center text-[#8D8176]">
                  No saved leads in this view. Save one from Find businesses.
                </td>
              </tr>
            ) : (
              slice.map((l) => {
                const d = desk.demoByBusiness.get(l.business.id);
                const state = outreachState(l, d);
                return (
                  <tr key={l.business.id} className="border-t border-[#2C2622]">
                    <td className="px-3 py-2.5">
                      <button type="button" onClick={() => open(l.business.id)} className="text-left cursor-pointer hover:text-white">
                        <div>{l.business.name}</div>
                        <div className="text-[12px] text-[#8D8176]">
                          {l.meta.area} · {l.meta.distanceKm?.toFixed(1)} km
                        </div>
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-[#C4B5A5]">{websiteLabel(l.meta.websiteStatus)}</td>
                    <td className="px-3 py-2.5 text-[#C4B5A5]">{d ? (d.status === 'PUBLISHED' ? 'Approved' : 'Draft') : '—'}</td>
                    <td className="px-3 py-2.5">
                      <button type="button" onClick={() => open(l.business.id)} className="cursor-pointer text-[#E4C7A8]">
                        {state}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <Pager page={safePage} pages={pages} onChange={setPage} />
      </div>

      {active && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <button type="button" className="absolute inset-0 bg-black/65 cursor-pointer" aria-label="Close" onClick={close} />
          <aside className="relative w-full max-w-xl h-full overflow-y-auto bg-[#100E0C] border-l border-[#2C2622] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl">{active.business.name}</h3>
                <p className="text-[12px] text-[#8D8176] mt-1">
                  {active.meta.area} · {websiteLabel(active.meta.websiteStatus)} · {active.business.rating.toFixed(1)} from {active.business.reviewCount} reviews
                </p>
              </div>
              <button type="button" onClick={close} className={quietBtn}>
                Close
              </button>
            </div>

            <p className="text-[13px] text-[#C4B5A5] leading-relaxed mt-4">{active.business.research.description}</p>

            <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mt-5 mb-2">Template</h4>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  className={`text-left px-3 py-2 border cursor-pointer ${templateId === t.id ? 'border-[#F3EADF]' : 'border-[#3A332C]'}`}
                >
                  <div className="text-[12px]">{t.name}</div>
                  <div className="text-[11px] text-[#8D8176] mt-0.5">{t.blocks.join(' · ')}</div>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <button
                type="button"
                disabled={busy}
                className={quietBtn}
                onClick={() => {
                  deskService.approveTemplate(active.business.id, templateId);
                  const pts = pointsService.award(fpId, 'APPROVE_TEMPLATE', `Approved ${templateName(templateId)} for ${active.business.name}`, `template:${active.business.id}`);
                  toast(pts ? `Template approved · +${pts} pts` : 'Template saved', 'success');
                }}
              >
                Approve template for demo
              </button>
              {!demo && (
                <button
                  type="button"
                  disabled={busy}
                  className={primaryBtn}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      deskService.approveTemplate(active.business.id, templateId);
                      await demoService.generateDraft(active.business.id, fpId, undefined, templateId);
                      const pts = pointsService.award(fpId, 'GENERATE_DEMO', `Generated a demo for ${active.business.name}`, `demo:${active.business.id}`);
                      toast(pts ? `Demo drafted · +${pts} pts` : 'Demo drafted', 'success');
                    } catch (err: unknown) {
                      toast(err instanceof Error ? err.message : 'Could not generate', 'error');
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Generate with template
                </button>
              )}
            </div>
            {active.meta.templateApproved && (
              <p className="text-[12px] text-[#9AAB9E] mt-2">{templateName(active.meta.templateId)} is approved for this lead.</p>
            )}

            <div className="mt-5 flex items-center justify-between gap-3">
              <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">Demo</h4>
              {demo?.status === 'PUBLISHED' && (
                <Link to={`/demo/${demo.slug}`} target="_blank" className="text-[12px] text-[#E7D5C3]">
                  Open public preview
                </Link>
              )}
            </div>
            <div className="mt-2">
              {version ? (
                <DemoBlocks sections={version.website.sections} />
              ) : (
                <div className="border border-[#2C2622] px-4 py-6 text-[13px] text-[#8D8176]">
                  No demo yet. Generate one from Find businesses.
                </div>
              )}
            </div>
            {demo?.status === 'DRAFT' && (
              <button type="button" disabled={busy} onClick={approveDemo} className={`${primaryBtn} mt-3`}>
                Approve demo
              </button>
            )}
            {demo?.status === 'PUBLISHED' && <p className="text-[12px] text-[#9AAB9E] mt-2">Approved. Safe to send.</p>}

            <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mt-6 mb-2">Outreach</h4>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {(['EMAIL', 'WHATSAPP', 'CALL'] as OutreachChannel[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChannel(c)}
                  className={`py-1.5 text-[12px] cursor-pointer border ${channel === c ? 'border-[#F3EADF] text-[#F4EDE4]' : 'border-[#3A332C] text-[#8D8176]'}`}
                >
                  {CHANNEL_LABEL[c]}
                </button>
              ))}
            </div>
            <p className="text-[12px] text-[#8D8176] mb-2">{contact}</p>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className={`${fieldCls} mb-2`} aria-label="Subject" />
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className={`${fieldCls} leading-relaxed`} aria-label="Message" />
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" disabled={busy || demo?.status !== 'PUBLISHED'} onClick={writeMessage} className={quietBtn}>
                Draft with AI
              </button>
              <button type="button" disabled={busy} onClick={saveMessage} className={quietBtn}>
                Save draft
              </button>
              <button type="button" disabled={busy || active.business.pitch?.status === 'SENT'} onClick={send} className={primaryBtn}>
                {channel === 'CALL' ? 'Log the call' : channel === 'WHATSAPP' ? 'Send WhatsApp' : 'Send email'}
              </button>
            </div>
            {active.business.pitch?.status === 'SENT' && (
              <p className="text-[12px] text-[#8D8176] mt-2">Sent {ago(active.business.pitch.sentAt)}.</p>
            )}

            {(active.business.conversations?.length || 0) > 0 && (
              <div className="mt-5 space-y-2">
                <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">Thread</h4>
                {active.business.conversations!.map((m) => (
                  <div key={m.id} className="border border-[#2C2622] px-3 py-2 text-[13px]">
                    <div className="text-[11px] text-[#8D8176] mb-1">
                      {m.sender === 'owner' ? 'Owner' : 'You'} · {ago(m.timestamp)}
                    </div>
                    <p className="whitespace-pre-wrap text-[#E7DCCB] leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>
            )}

            {active.business.pitch?.status === 'SENT' && active.business.status !== 'CONVERTED' && (
              <div className="mt-5 border border-[#2C2622] p-3">
                <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mb-2">Record a reply</h4>
                <div className="flex flex-wrap gap-2">
                  <select value={reply} onChange={(e) => setReply(e.target.value as typeof reply)} className={fieldCls}>
                    <option value="INTERESTED">Interested</option>
                    <option value="PRICING">Asked for a price</option>
                    <option value="NOT_NOW">Not now</option>
                  </select>
                  <button type="button" disabled={busy} onClick={recordReply} className={quietBtn}>
                    Record
                  </button>
                </div>
              </div>
            )}

            {active.business.status === 'RESPONDED' && !projectId && (
              <div className="mt-5 border border-[#2C2622] p-3">
                <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mb-2">Open as a project</h4>
                <label className="text-[12px] text-[#C4B5A5] block mb-2">
                  Agreed fee (PKR)
                  <input
                    type="number"
                    min={10000}
                    step={1000}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className={`${fieldCls} mt-1`}
                  />
                </label>
                <button type="button" disabled={busy} onClick={startProject} className={primaryBtn}>
                  Start project
                </button>
              </div>
            )}
            {projectId && (
              <Link to={`/f/work?project=${projectId}`} className="inline-block mt-4 text-[13px] text-[#E7D5C3]">
                Open the project
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

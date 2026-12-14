import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { deskService } from '../../services/deskService.ts';
import { pointsService } from '../../services/pointsService.ts';
import { DEMO_TEMPLATES, suggestTemplate, templateName } from '../../data/demoTemplates.ts';
import { formatMoney } from '../../components/ui/index.tsx';
import { pageWrap, fieldCls, primaryBtn, quietBtn, ago, Pager, PAGE_SIZE } from './shared.tsx';

type Budget = 'ALL' | 'UNDER' | 'MID' | 'HIGH';
type Urgency = 'ALL' | '14' | '30';

export const CustomersPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [budget, setBudget] = useState<Budget>('ALL');
  const [urgency, setUrgency] = useState<Urgency>('ALL');
  const [page, setPage] = useState(1);
  const [templateId, setTemplateId] = useState('restaurant');
  const [busy, setBusy] = useState(false);

  const briefs = useMemo(
    () =>
      db.requirements
        .filter((r) => r.status === 'OPEN' && (r.visibility === 'PUBLIC' || r.invitedFreelancerIds.includes(fpId)))
        .slice()
        .sort((a, b) => (a.deadline < b.deadline ? -1 : 1)),
    [db, fpId]
  );
  const categories = ['All', ...Array.from(new Set(briefs.map((r) => r.category))).sort()];

  useEffect(() => setPage(1), [category, budget, urgency]);

  const filtered = briefs.filter((r) => {
    if (category !== 'All' && r.category !== category) return false;
    if (budget === 'UNDER' && r.budgetMax >= 80000) return false;
    if (budget === 'MID' && (r.budgetMax < 80000 || r.budgetMin >= 150000)) return false;
    if (budget === 'HIGH' && r.budgetMin < 150000) return false;
    const days = Math.ceil((new Date(r.deadline).getTime() - Date.now()) / 86400000);
    if (urgency === '14' && days > 14) return false;
    if (urgency === '30' && days > 30) return false;
    return true;
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safe = Math.min(page, pages);
  const slice = filtered.slice((safe - 1) * PAGE_SIZE, safe * PAGE_SIZE);
  const openId = params.get('brief');
  const active = briefs.find((r) => r.id === openId) || null;
  const chat = active ? db.chats.find((c) => c.requirementId === active.id && c.freelancerId === fpId) : undefined;

  useEffect(() => {
    if (active) setTemplateId(suggestTemplate(active.category));
  }, [active?.id]);

  const daysLeft = (deadline: string) => Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);

  const pitch = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const id = await deskService.pitchCustomer({
        freelancerId: fpId,
        freelancerName: session!.user.name,
        requirementId: active.id,
        templateId,
      });
      const pts = pointsService.award(fpId, 'SEND_OUTREACH', `Pitched ${active.title}`, `pitch:${active.id}`);
      toast(pts ? `Pitch sent · +${pts} pts` : 'Thread already open', 'success');
      navigate(`/f/chats?id=${id}`);
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not send the pitch', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={pageWrap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-2xl">Customers</h2>
          <p className="text-[12px] text-[#8D8176] mt-1">{filtered.length} open briefs</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-2 mb-4">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldCls} aria-label="Category">
          {categories.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>
          ))}
        </select>
        <select value={budget} onChange={(e) => setBudget(e.target.value as Budget)} className={fieldCls} aria-label="Budget">
          <option value="ALL">Any budget</option>
          <option value="UNDER">Under PKR 80,000</option>
          <option value="MID">PKR 80,000 – 150,000</option>
          <option value="HIGH">PKR 150,000 and up</option>
        </select>
        <select value={urgency} onChange={(e) => setUrgency(e.target.value as Urgency)} className={fieldCls} aria-label="Urgency">
          <option value="ALL">Any deadline</option>
          <option value="14">Due within 14 days</option>
          <option value="30">Due within 30 days</option>
        </select>
      </div>

      <div className="border border-[#2C2622] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[680px]">
          <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
            <tr className="border-b border-[#2C2622]">
              <th className="px-3 py-2 font-medium">Brief</th>
              <th className="px-3 py-2 font-medium">Budget</th>
              <th className="px-3 py-2 font-medium">Due</th>
              <th className="px-3 py-2 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {slice.map((r) => {
              const customer = db.customers.find((c) => c.id === r.customerId);
              const days = daysLeft(r.deadline);
              const pitched = db.chats.some((c) => c.requirementId === r.id && c.freelancerId === fpId);
              return (
                <tr key={r.id} className="border-t border-[#2C2622]">
                  <td className="px-3 py-2.5">
                    <button type="button" className="text-left cursor-pointer hover:text-white" onClick={() => setParams({ brief: r.id })}>
                      <div>{r.title}</div>
                      <div className="text-[12px] text-[#8D8176]">{customer?.companyName} · {customer?.location} · {r.category}</div>
                    </button>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#C4B5A5]">
                    {formatMoney(r.budgetMin, r.currency)}–{formatMoney(r.budgetMax, r.currency)}
                  </td>
                  <td className="px-3 py-2.5 text-[#E4C7A8]">{days <= 14 ? `${days}d` : ago(r.createdAt)}</td>
                  <td className="px-3 py-2.5 text-right text-[12px] text-[#8D8176]">{pitched ? 'In chat' : 'Open'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pager page={safe} pages={pages} onChange={setPage} />
      </div>

      {active && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <button type="button" className="absolute inset-0 bg-black/65 cursor-pointer" aria-label="Close brief" onClick={() => setParams({})} />
          <aside className="relative w-full max-w-md h-full overflow-y-auto bg-[#100E0C] border-l border-[#2C2622] p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-serif text-2xl">{active.title}</h3>
              <button type="button" className={quietBtn} onClick={() => setParams({})}>Close</button>
            </div>
            <p className="text-[12px] text-[#8D8176] mt-2">
              {db.customers.find((c) => c.id === active.customerId)?.companyName} · due {active.deadline} · {formatMoney(active.budgetMin)}–{formatMoney(active.budgetMax)}
            </p>
            <p className="text-[13px] text-[#E7DCCB] leading-relaxed mt-4 whitespace-pre-wrap">{active.description}</p>
            <h4 className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] mt-5 mb-2">Template to attach</h4>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  className={`text-left px-3 py-2 border cursor-pointer ${templateId === t.id ? 'border-[#F3EADF]' : 'border-[#3A332C]'}`}
                >
                  <div className="text-[13px]">{t.name}</div>
                  <div className="text-[12px] text-[#8D8176]">{t.blurb}</div>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {chat ? (
                <button type="button" className={primaryBtn} onClick={() => navigate(`/f/chats?id=${chat.id}`)}>Open chat</button>
              ) : (
                <button type="button" disabled={busy} className={primaryBtn} onClick={pitch}>
                  {busy ? 'Sending' : `Send AI pitch · ${templateName(templateId)}`}
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

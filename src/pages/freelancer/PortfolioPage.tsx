import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { deskService } from '../../services/deskService.ts';
import { pointsService } from '../../services/pointsService.ts';
import { templateName } from '../../data/demoTemplates.ts';
import { pageWrap, fieldCls, primaryBtn, quietBtn } from './shared.tsx';

export const PortfolioPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const fp = session!.freelancerProfile!;
  const pieces = db.portfolio
    .filter((p) => p.freelancerId === fp.id)
    .slice()
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
  const [editing, setEditing] = useState<string | null>(null);
  const [summary, setSummary] = useState('');
  const [url, setUrl] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', client: '', category: 'Restaurant', summary: '', liveUrl: '', stack: 'React' });

  const startEdit = (id: string) => {
    const row = pieces.find((p) => p.id === id);
    if (!row) return;
    setEditing(id);
    setSummary(row.summary);
    setUrl(row.liveUrl);
  };

  const saveEdit = (id: string) => {
    deskService.updatePortfolio(id, { summary: summary.trim(), liveUrl: url.trim() });
    setEditing(null);
    toast('Saved', 'success');
  };

  const publishNew = () => {
    if (!form.title.trim() || !form.liveUrl.trim()) {
      toast('Title and a live link are required', 'error');
      return;
    }
    const piece = deskService.addPortfolio({
      freelancerId: fp.id,
      title: form.title.trim(),
      client: form.client.trim() || 'Client',
      category: form.category,
      summary: form.summary.trim() || form.title.trim(),
      liveUrl: form.liveUrl.trim(),
      stack: form.stack.split(',').map((s) => s.trim()).filter(Boolean),
      featured: false,
      hidden: false,
    });
    const pts = pointsService.award(fp.id, 'PUBLISH_PORTFOLIO', `Published ${piece.title}`, `port:${piece.id}`);
    toast(pts ? `Published · +${pts} pts` : 'Published', 'success');
    setAdding(false);
    setForm({ title: '', client: '', category: 'Restaurant', summary: '', liveUrl: '', stack: 'React' });
  };

  return (
    <div className={pageWrap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-2xl">Portfolio</h2>
          <p className="text-[12px] text-[#8D8176] mt-1">{pieces.filter((p) => !p.hidden).length} visible on the public page</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={quietBtn} onClick={() => setAdding((v) => !v)}>Add piece</button>
          <Link to={`/dev/${fp.username}`} target="_blank" className={primaryBtn}>Preview as customer</Link>
        </div>
      </div>

      {adding && (
        <div className="border border-[#2C2622] p-4 mb-4 grid sm:grid-cols-2 gap-2">
          <input className={fieldCls} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className={fieldCls} placeholder="Client" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
          <input className={fieldCls} placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input className={fieldCls} placeholder="Live URL" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} />
          <input className={`${fieldCls} sm:col-span-2`} placeholder="One-line summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <input className={fieldCls} placeholder="Stack, comma separated" value={form.stack} onChange={(e) => setForm({ ...form, stack: e.target.value })} />
          <button type="button" className={primaryBtn} onClick={publishNew}>Publish</button>
        </div>
      )}

      <div className="border border-[#2C2622] divide-y divide-[#2C2622]">
        {pieces.length === 0 && <p className="px-3 py-6 text-[13px] text-[#8D8176]">Nothing published yet.</p>}
        {pieces.map((p) => (
          <div key={p.id} className="px-3 py-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13px]">
                  {p.title}
                  {p.featured && <span className="text-[#E4C7A8]"> · Featured</span>}
                  {p.hidden && <span className="text-[#8D8176]"> · Hidden</span>}
                </div>
                <div className="text-[12px] text-[#8D8176] mt-0.5">
                  {p.client} · {p.category} · {templateName(p.templateId)} · {p.stack.join(', ')}
                </div>
                <p className="text-[13px] text-[#C4B5A5] mt-1">{p.summary}</p>
                {p.beforeNote && <p className="text-[12px] text-[#8D8176] mt-1">Before: {p.beforeNote}</p>}
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="text-[12px] text-[#E7D5C3] mt-1 inline-block">{p.liveUrl}</a>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={quietBtn} onClick={() => deskService.movePortfolio(p.id, -1)}>Up</button>
                <button type="button" className={quietBtn} onClick={() => deskService.movePortfolio(p.id, 1)}>Down</button>
                <button type="button" className={quietBtn} onClick={() => deskService.updatePortfolio(p.id, { featured: !p.featured })}>{p.featured ? 'Unfeature' : 'Feature'}</button>
                <button type="button" className={quietBtn} onClick={() => deskService.updatePortfolio(p.id, { hidden: !p.hidden })}>{p.hidden ? 'Show' : 'Hide'}</button>
                <button type="button" className={quietBtn} onClick={() => (editing === p.id ? setEditing(null) : startEdit(p.id))}>Edit</button>
              </div>
            </div>
            {editing === p.id && (
              <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 mt-3">
                <input className={fieldCls} value={summary} onChange={(e) => setSummary(e.target.value)} aria-label="Summary" />
                <input className={fieldCls} value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Live URL" />
                <button type="button" className={primaryBtn} onClick={() => saveEdit(p.id)}>Save</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { leadService } from '../../services/leadService.ts';
import { demoService } from '../../services/demoService.ts';
import { pointsService } from '../../services/pointsService.ts';
import type { WebsiteStatus } from '../../services/mockDb.ts';
import { useScoutDesk } from './useScoutDesk.ts';
import {
  pageWrap, fieldCls, primaryBtn, quietBtn, websiteLabel, isWeakSite, Pager, PAGE_SIZE, SCOUT_RADIUS_KM,
} from './shared.tsx';

type Presence = 'ALL' | 'NONE' | 'WEAK' | 'LIVE';

export const DiscoverBusinessesPage: React.FC = () => {
  const { session } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const desk = useScoutDesk(fpId);

  const [radius, setRadius] = useState(SCOUT_RADIUS_KM);
  const [category, setCategory] = useState('All');
  const [presence, setPresence] = useState<Presence>('ALL');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(desk.leads.map((l) => l.business.category))).sort()],
    [desk.leads]
  );

  useEffect(() => {
    setPage(1);
  }, [radius, category, presence, query]);

  const filtered = desk.leads.filter((l) => {
    const km = l.meta.distanceKm ?? 99;
    if (km > radius) return false;
    if (category !== 'All' && l.business.category !== category) return false;
    const ws = l.meta.websiteStatus;
    if (presence === 'NONE' && ws !== 'NONE') return false;
    if (presence === 'WEAK' && !isWeakSite(ws)) return false;
    if (presence === 'LIVE' && ws !== 'WORKING') return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      l.business.name.toLowerCase().includes(q) ||
      (l.meta.area || '').toLowerCase().includes(q) ||
      l.business.category.toLowerCase().includes(q)
    );
  });

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const save = async (id: string, name: string) => {
    setBusy(id);
    try {
      await leadService.saveSelectedLeads([id]);
      const pts = pointsService.award(fpId, 'SAVE_LEAD', `Saved ${name}`, `save:${id}`);
      toast(pts ? `Saved ${name} · +${pts} pts` : `${name} is already saved`, pts ? 'success' : 'info');
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not save', 'error');
    } finally {
      setBusy(null);
    }
  };

  const generate = async (id: string, name: string, hasDemo: boolean) => {
    if (hasDemo) {
      navigate(`/f/outreach?lead=${id}`);
      return;
    }
    setBusy(id);
    try {
      await leadService.saveSelectedLeads([id]);
      const savePts = pointsService.award(fpId, 'SAVE_LEAD', `Saved ${name}`, `save:${id}`);
      await demoService.generateDraft(id, fpId);
      const demoPts = pointsService.award(fpId, 'GENERATE_DEMO', `Generated a demo for ${name}`, `demo:${id}`);
      const pts = savePts + demoPts;
      toast(pts ? `Demo drafted for ${name} · +${pts} pts` : `Demo updated for ${name}`, 'success');
      navigate(`/f/outreach?lead=${id}`);
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not generate a demo', 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={pageWrap}>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="font-serif text-2xl">Find businesses</h2>
          <p className="text-[12px] text-[#8D8176] mt-1">
            {filtered.length} within {radius} km of F-7 Markaz
          </p>
        </div>
        <label className="text-[12px] text-[#C4B5A5] min-w-[220px]">
          <span className="flex justify-between mb-1">
            <span>Radius</span>
            <span className="tabular-nums text-[#F4EDE4]">{radius} km</span>
          </span>
          <input
            type="range"
            min={2}
            max={25}
            step={1}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-[#F3EADF]"
          />
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-2 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name or area"
          className={fieldCls}
          aria-label="Search businesses"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={fieldCls} aria-label="Category">
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All categories' : c}
            </option>
          ))}
        </select>
        <select value={presence} onChange={(e) => setPresence(e.target.value as Presence)} className={fieldCls} aria-label="Website status">
          <option value="ALL">Any website status</option>
          <option value="NONE">No website</option>
          <option value="WEAK">Weak or broken site</option>
          <option value="LIVE">Live website</option>
        </select>
      </div>

      <div className="border border-[#2C2622] overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[720px]">
          <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
            <tr className="border-b border-[#2C2622]">
              <th className="px-3 py-2 font-medium">Business</th>
              <th className="px-3 py-2 font-medium">Area</th>
              <th className="px-3 py-2 font-medium">km</th>
              <th className="px-3 py-2 font-medium">Website</th>
              <th className="px-3 py-2 font-medium text-right"> </th>
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-[13px] text-[#8D8176]">
                  Nothing in this radius. Open it toward Rawalpindi.
                </td>
              </tr>
            ) : (
              slice.map((l) => {
                const demo = desk.demoByBusiness.get(l.business.id);
                const ws = l.meta.websiteStatus as WebsiteStatus;
                return (
                  <tr key={l.business.id} className="border-t border-[#2C2622] align-top">
                    <td className="px-3 py-2.5">
                      <div className="text-[#F4EDE4]">{l.business.name}</div>
                      <div className="text-[12px] text-[#8D8176]">
                        {l.business.category} · {l.business.rating.toFixed(1)} · {l.business.reviewCount} reviews
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-[#C4B5A5]">{l.meta.area}</td>
                    <td className="px-3 py-2.5 tabular-nums text-[#C4B5A5]">{(l.meta.distanceKm ?? 0).toFixed(1)}</td>
                    <td className="px-3 py-2.5">
                      <div className={ws === 'WORKING' ? 'text-[#9AAB9E]' : 'text-[#E4C7A8]'}>{websiteLabel(ws)}</div>
                      {l.meta.saved && <div className="text-[11px] text-[#8D8176] mt-0.5">Saved</div>}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-2">
                        {!l.meta.saved && (
                          <button
                            type="button"
                            disabled={busy === l.business.id}
                            onClick={() => save(l.business.id, l.business.name)}
                            className={quietBtn}
                          >
                            Save
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy === l.business.id}
                          onClick={() => generate(l.business.id, l.business.name, Boolean(demo))}
                          className={primaryBtn}
                        >
                          {busy === l.business.id ? 'Working' : demo ? 'Review demo' : 'Generate demo'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <Pager page={safePage} pages={pages} onChange={setPage} />
      </div>
    </div>
  );
};

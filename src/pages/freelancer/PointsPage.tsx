import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { POINT_RULES } from '../../services/pointsService.ts';
import { useScoutDesk } from './useScoutDesk.ts';
import { pageWrap, ago, Pager, PAGE_SIZE } from './shared.tsx';

export const PointsRankPage: React.FC = () => {
  const { session } = useAuth();
  const fp = session!.freelancerProfile!;
  const desk = useScoutDesk(fp.id);
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(desk.events.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const rows = desk.events.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const { current, next, pct, remaining } = desk.rank;
  const standing = desk.standing;

  const judged = [
    { label: 'Scout points', value: String(desk.total), note: 'What you do on this desk: save, demo, send, convert.' },
    { label: 'Completed projects', value: String(fp.completedProjects), note: 'Finished work, including jobs closed before this week.' },
    { label: 'Client rating', value: standing && standing.reviewCount > 0 ? standing.avgRating.toFixed(1) : '—', note: standing && standing.reviewCount > 0 ? `${standing.reviewCount} review${standing.reviewCount === 1 ? '' : 's'} on delivered projects.` : 'No reviews yet.' },
    { label: 'Verification', value: fp.verified ? 'Verified' : 'Unverified', note: 'Clients see a verified mark on your public profile.' },
  ];

  return (
    <div className={pageWrap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176]">{current.name}</p>
          <h2 className="font-serif text-[2.5rem] leading-none tabular-nums mt-1">{desk.total}</h2>
          <p className="text-[13px] text-[#C4B5A5] mt-3 max-w-md">{current.note}</p>
        </div>
        <div className="sm:text-right min-w-[200px]">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">{next ? `Next · ${next.name}` : 'Highest rank'}</div>
          <div className="mt-2 h-px w-full bg-[#2C2622] relative">
            <div className="absolute left-0 top-[-1px] h-[2px] bg-[#F3EADF]" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-[12px] text-[#8D8176] mt-2">{next ? `${remaining} points to go` : 'Nothing above this.'}</div>
        </div>
      </div>

      <section className="mb-8">
        <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176] mb-2">How you are judged</h3>
        <div className="border border-[#2C2622] divide-y divide-[#2C2622]">
          {judged.map((row) => (
            <div key={row.label} className="grid sm:grid-cols-[160px_88px_1fr] gap-1 sm:gap-3 px-3 py-2.5 text-[13px]">
              <div className="text-[#8D8176]">{row.label}</div>
              <div className="text-[#F4EDE4] tabular-nums">{row.value}</div>
              <div className="text-[#C4B5A5]">{row.note}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176] mb-2">What earns points</h3>
        <div className="border border-[#2C2622] overflow-x-auto">
          <table className="w-full text-left text-[13px] min-w-[560px]">
            <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
              <tr className="border-b border-[#2C2622]">
                <th className="px-3 py-2 font-medium">Action</th>
                <th className="px-3 py-2 font-medium">Points</th>
                <th className="px-3 py-2 font-medium">Why it counts</th>
              </tr>
            </thead>
            <tbody>
              {POINT_RULES.map((rule) => (
                <tr key={rule.reason} className="border-t border-[#2C2622]">
                  <td className="px-3 py-2.5">{rule.action}</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#E4C7A8]">+{rule.points}</td>
                  <td className="px-3 py-2.5 text-[#C4B5A5]">{rule.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176] mb-2">Recent points</h3>
        <div className="border border-[#2C2622]">
          <table className="w-full text-left text-[13px]">
            <thead className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">
              <tr className="border-b border-[#2C2622]">
                <th className="px-3 py-2 font-medium">When</th>
                <th className="px-3 py-2 font-medium">Event</th>
                <th className="px-3 py-2 font-medium text-right">Pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-[#2C2622]">
                  <td className="px-3 py-2.5 text-[#8D8176] whitespace-nowrap">{ago(e.createdAt)}</td>
                  <td className="px-3 py-2.5">{e.label}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[#E4C7A8]">+{e.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager page={safePage} pages={pages} onChange={setPage} />
        </div>
      </section>
    </div>
  );
};

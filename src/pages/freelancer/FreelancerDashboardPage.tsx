import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useScoutDesk } from './useScoutDesk.ts';
import { formatMoney } from '../../components/ui/index.tsx';
import { pageWrap, websiteLabel, ago, SCOUT_RADIUS_KM } from './shared.tsx';

export const FreelancerDashboardPage: React.FC = () => {
  const { session } = useAuth();
  const fp = session!.freelancerProfile!;
  const desk = useScoutDesk(fp.id);
  const first = session?.user.name.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const previewLeads = desk.inRange.filter((l) => l.meta.websiteStatus !== 'WORKING').slice(0, 3);
  const previewReqs = desk.openReqs.slice(0, 3);
  const sum = (status: 'PAID' | 'SENT' | 'OVERDUE') =>
    desk.invoices.filter((i) => i.status === status).reduce((s, i) => s + i.total, 0);

  const kpis = [
    { label: `Within ${SCOUT_RADIUS_KM} km`, value: desk.inRange.length, to: '/f/discover' },
    { label: 'Demos to approve', value: desk.drafts.length, to: '/f/outreach' },
    { label: 'Awaiting reply', value: desk.awaiting.length, to: '/f/outreach' },
    { label: 'Active projects', value: desk.activeProjects.length, to: '/f/work' },
  ];

  return (
    <div className={pageWrap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176]">F-7 Markaz desk</p>
          <h2 className="font-serif text-[1.75rem] leading-tight mt-1">
            {hello}, {first}
          </h2>
        </div>
        <Link to="/f/points" className="sm:text-right group">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">{desk.rank.current.name}</div>
          <div className="font-serif text-3xl tabular-nums leading-none mt-1">{desk.total}</div>
          <div className="mt-2 h-px w-36 bg-[#2C2622] ml-auto relative">
            <div className="absolute inset-y-0 left-0 bg-[#F3EADF]" style={{ width: `${desk.rank.pct}%`, height: 2, top: -0.5 }} />
          </div>
          <div className="text-[11px] text-[#8D8176] mt-1.5">
            {desk.rank.next ? `${desk.rank.remaining} pts to ${desk.rank.next.name}` : 'Top rank'}
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#2C2622]">
        {kpis.map((k) => (
          <Link
            key={k.label}
            to={k.to}
            className="px-4 py-3 border-b border-r border-[#2C2622] [&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4)]:border-r-0 lg:border-b-0 hover:bg-[#181512]"
          >
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">{k.label}</div>
            <div className="font-serif text-[1.65rem] tabular-nums leading-none mt-2">{k.value}</div>
          </Link>
        ))}
      </div>
      <Link to="/f/work?tab=billing" className="grid grid-cols-3 border border-[#2C2622] border-t-0 hover:bg-[#181512]">
        <div className="px-4 py-3 border-r border-[#2C2622]">
          <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Collected</div>
          <div className="text-[15px] tabular-nums mt-1">{formatMoney(sum('PAID'))}</div>
        </div>
        <div className="px-4 py-3 border-r border-[#2C2622]">
          <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Pending</div>
          <div className="text-[15px] tabular-nums mt-1">{formatMoney(sum('SENT'))}</div>
        </div>
        <div className="px-4 py-3">
          <div className="text-[10px] uppercase tracking-[0.14em] text-[#8D8176]">Overdue</div>
          <div className="text-[15px] tabular-nums mt-1">{formatMoney(sum('OVERDUE'))}</div>
        </div>
      </Link>

      <section className="mt-8">
        <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176] mb-2">Next</h3>
        <ol className="border border-[#2C2622] divide-y divide-[#2C2622]">
          {desk.actions.length === 0 ? (
            <li className="px-4 py-3 text-[13px] text-[#A3988C]">Nothing is waiting on you.</li>
          ) : (
            desk.actions.map((a, i) => (
              <li key={a.id}>
                <Link to={a.to} className="flex gap-4 px-4 py-3 hover:bg-[#181512]">
                  <span className="font-serif text-[#8D8176] w-4">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block text-[13px] text-[#F4EDE4]">{a.title}</span>
                    <span className="block text-[12px] text-[#8D8176] mt-0.5">{a.detail}</span>
                  </span>
                </Link>
              </li>
            ))
          )}
        </ol>
      </section>

      <div className="grid lg:grid-cols-2 gap-8 mt-8">
        <section>
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176]">Nearby, weak web presence</h3>
            <Link to="/f/discover" className="text-[12px] text-[#E7D5C3] hover:text-white">
              Find businesses
            </Link>
          </div>
          <table className="w-full text-left text-[13px] border border-[#2C2622]">
            <tbody>
              {previewLeads.map((l) => (
                <tr key={l.business.id} className="border-t border-[#2C2622] first:border-t-0">
                  <td className="px-3 py-2.5">
                    <div>{l.business.name}</div>
                    <div className="text-[12px] text-[#8D8176]">
                      {l.meta.area} · {l.meta.distanceKm?.toFixed(1)} km
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right text-[12px] text-[#C4B5A5]">{websiteLabel(l.meta.websiteStatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#8D8176]">Open requests</h3>
            <Link to="/f/customers" className="text-[12px] text-[#E7D5C3] hover:text-white">
              Customers
            </Link>
          </div>
          <table className="w-full text-left text-[13px] border border-[#2C2622]">
            <tbody>
              {previewReqs.length === 0 ? (
                <tr>
                  <td className="px-3 py-3 text-[12px] text-[#8D8176]">No open requests.</td>
                </tr>
              ) : (
                previewReqs.map((r) => (
                  <tr key={r.id} className="border-t border-[#2C2622] first:border-t-0">
                    <td className="px-3 py-2.5">
                      <Link to={`/f/customers?brief=${r.id}`} className="hover:text-white">
                        {r.title}
                      </Link>
                      <div className="text-[12px] text-[#8D8176]">
                        PKR {r.budgetMin.toLocaleString()}–{r.budgetMax.toLocaleString()} · {ago(r.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

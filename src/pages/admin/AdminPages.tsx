import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Trash2, Plus, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { useDb, resetDb, type WebsiteStatus } from '../../services/mockDb.ts';
import { adminService, getAdminMetrics } from '../../services/adminService.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { useToast } from '../../hooks/useToast.tsx';
import { Badge, StatCard, formatMoney } from '../../components/ui/index.tsx';
import type { BusinessStatus, Demo } from '../../types/index.ts';

const CATEGORY_LABELS: Record<'SKILL' | 'BUSINESS_CATEGORY', string> = {
  SKILL: 'Skills',
  BUSINESS_CATEGORY: 'Business Categories',
};

function humanizeKey(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());
}

function titleCaseEnum(value: string) {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

const WEBSITE_LABELS: Record<WebsiteStatus, string> = {
  NONE: 'No Website',
  OUTDATED: 'Outdated',
  WORKING: 'Working',
  BROKEN: 'Broken',
  UNDER_CONSTRUCTION: 'Under Construction',
};

function websiteTone(status: WebsiteStatus): 'warning' | 'accent' | 'success' | 'danger' | 'neutral' {
  if (status === 'NONE' || status === 'UNDER_CONSTRUCTION') return 'warning';
  if (status === 'OUTDATED') return 'accent';
  if (status === 'WORKING') return 'success';
  if (status === 'BROKEN') return 'danger';
  return 'neutral';
}

function stageTone(status: BusinessStatus): 'success' | 'info' | 'warning' | 'neutral' {
  if (status === 'CONVERTED') return 'success';
  if (status === 'DEPLOYED' || status === 'RESPONDED') return 'info';
  if (status === 'OUTREACH_SENT' || status === 'BUILT') return 'warning';
  return 'neutral';
}

function demoStatusTone(status: Demo['status']): 'success' | 'warning' | 'neutral' {
  if (status === 'PUBLISHED') return 'success';
  if (status === 'UNPUBLISHED') return 'warning';
  return 'neutral';
}

export const AdminOverviewPage: React.FC = () => {
  useDb();
  const m = getAdminMetrics();
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard label="Freelancers" value={m.totalFreelancers} sub={`${m.verifiedFreelancers} verified`} />
        <StatCard label="Customers" value={m.totalCustomers} />
        <StatCard label="External Leads" value={m.totalLeads} />
        <StatCard label="Published Demos" value={m.publishedDemos} />
        <StatCard label="Open Disputes" value={m.openDisputes} />
      </div>
      <SnapshotBars
        bars={[
          { label: 'Leads', val: m.totalLeads },
          { label: 'Demos', val: m.publishedDemos },
          { label: 'Open Requests', val: m.openRequirements },
          { label: 'Projects', val: m.activeProjects + m.completedProjects },
          { label: 'Reviews', val: m.totalReviews },
        ]}
      />
    </div>
  );
};

function SnapshotBars({ bars }: { bars: Array<{ label: string; val: number }> }) {
  const max = Math.max(1, ...bars.map((b) => b.val));
  return (
    <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-6 space-y-4">
      {bars.map((b) => (
        <div key={b.label} className="space-y-1">
          <div className="flex justify-between text-xs"><span>{b.label}</span><span className="font-mono font-bold tabular-nums text-[#E07A5F]">{b.val}</span></div>
          <div className="h-3 rounded-full bg-[#241E19] overflow-hidden"><div className="h-full bg-[#E07A5F]" style={{ width: `${(b.val / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export const AdminFreelancersPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const list = freelancerService.listAll(true);
  return (
    <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-x-auto max-w-full">
      <table className="w-full text-xs text-left">
        <thead className="bg-[#14110E] text-[#8C7F73] uppercase text-[10px]">
          <tr>
            <th className="p-3 align-middle">Developer</th>
            <th className="p-3 align-middle">Status</th>
            <th className="p-3 align-middle">Verified</th>
            <th className="p-3 align-middle">Rank</th>
            <th className="p-3 align-middle">Boost</th>
            <th className="p-3 align-middle text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#241E19]">
          {list.map((f) => {
            const demos = db.demos.filter((demo) => demo.freelancerId === f.profile.id);
            const expanded = openId === f.profile.id;
            return (
              <React.Fragment key={f.profile.id}>
                <tr>
                  <td className="p-3 align-middle">
                    <button
                      type="button"
                      onClick={() => setOpenId(expanded ? null : f.profile.id)}
                      aria-expanded={expanded}
                      className="flex items-start gap-2 text-left cursor-pointer"
                    >
                      {expanded ? <ChevronDown className="w-4 h-4 mt-0.5 shrink-0" /> : <ChevronRight className="w-4 h-4 mt-0.5 shrink-0" />}
                      <span>
                        <span className="flex items-center gap-2">
                          <span className="font-semibold">{f.user.name}</span>
                          <Badge tone={demos.length ? 'info' : 'neutral'}>{demos.length} {demos.length === 1 ? 'demo' : 'demos'}</Badge>
                        </span>
                        <span className="block text-[11px] text-[#8C7F73]">{f.user.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="p-3 align-middle whitespace-nowrap">
                    <Badge tone={f.user.status === 'ACTIVE' ? 'success' : f.user.status === 'SUSPENDED' ? 'danger' : 'warning'}>{f.user.status}</Badge>
                  </td>
                  <td className="p-3 align-middle whitespace-nowrap">
                    {f.profile.verified ? <Badge tone="success">Yes</Badge> : <Badge tone="neutral">No</Badge>}
                  </td>
                  <td className="p-3 align-middle font-mono tabular-nums">{f.rankScore}</td>
                  <td className="p-3 align-middle">
                    <input
                      type="number"
                      aria-label={`Rank boost for ${f.user.name}`}
                      value={f.profile.rankBoost}
                      onChange={(e) => adminService.setFreelancerRankBoost(f.profile.id, Number(e.target.value))}
                      onClick={(e) => e.stopPropagation()}
                      className="w-14 px-1.5 py-1 rounded bg-[#12100E] border border-[#332A22] text-center tabular-nums"
                    />
                  </td>
                  <td className="p-3 align-middle">
                    <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                      <button
                        onClick={() => { adminService.setFreelancerVerified(f.profile.id, !f.profile.verified); toast('Verification updated', 'success'); }}
                        className="px-2.5 py-1 rounded-lg border border-[var(--gs-border)] bg-[#241E19] hover:bg-[#332A22] cursor-pointer"
                      >
                        {f.profile.verified ? 'Unverify' : 'Verify'}
                      </button>
                      <span className="w-px h-5 bg-[var(--gs-border)]" aria-hidden="true" />
                      <button
                        onClick={() => { adminService.setUserStatus(f.user.id, f.user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'); toast('Status updated', 'info'); }}
                        className="px-2.5 py-1 rounded-lg border border-red-500/25 bg-red-500/15 text-red-300 cursor-pointer"
                      >
                        {f.user.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                      </button>
                    </div>
                  </td>
                </tr>
                {expanded && (
                  <tr>
                    <td colSpan={6} className="px-3 pb-3 align-middle">
                      <div className="rounded-xl bg-[#14110E] border border-[#2B241D] divide-y divide-[#241E19]">
                        {demos.length === 0 ? (
                          <div className="px-4 py-3 text-[11px] text-[#8C7F73]">No demos generated yet.</div>
                        ) : demos.map((demo) => (
                          <div key={demo.id} className="px-4 py-3 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <div className="font-semibold truncate">/demo/{demo.slug}</div>
                              <div className="text-[11px] text-[#8C7F73] mt-1 flex items-center gap-2">
                                <span>{demo.versions.length} {demo.versions.length === 1 ? 'version' : 'versions'}</span>
                                <Badge tone={demoStatusTone(demo.status)}>{titleCaseEnum(demo.status)}</Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              {demo.status === 'PUBLISHED' && (
                                <Link to={`/demo/${demo.slug}`} target="_blank" className="flex items-center gap-1 text-[#68D391] hover:underline">
                                  <ExternalLink className="w-3.5 h-3.5" /> Open
                                </Link>
                              )}
                              {demo.status === 'PUBLISHED' && (
                                <button
                                  onClick={() => { adminService.unpublishDemo(demo.id); toast('Demo unpublished', 'info'); }}
                                  className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 cursor-pointer"
                                >
                                  Unpublish
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const db = useDb();
  return (
    <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
      {db.customers.map((c) => {
        const u = db.users.find((x) => x.id === c.userId);
        const reqCount = db.requirements.filter((r) => r.customerId === c.id).length;
        return (
          <div key={c.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              <div className="font-semibold truncate">{u?.name || c.companyName || 'Customer'}</div>
              <div className="text-[#8C7F73] truncate">{c.companyName || 'Individual'} · {c.location} · {reqCount} requirements</div>
            </div>
            {u && (
              <button
                onClick={() => adminService.setUserStatus(u.id, u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED')}
                className="shrink-0 px-3 py-1 rounded bg-[#241E19] cursor-pointer"
              >
                {u.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const AdminLeadsPage: React.FC = () => {
  const db = useDb();
  const [query, setQuery] = useState('');
  const [websiteFilter, setWebsiteFilter] = useState<'ALL' | WebsiteStatus>('ALL');
  const [stageFilter, setStageFilter] = useState<'ALL' | BusinessStatus>('ALL');

  const freelancerName = (freelancerId?: string) => {
    if (!freelancerId) return 'Unassigned';
    const profile = db.freelancers.find((item) => item.id === freelancerId);
    const user = profile ? db.users.find((item) => item.id === profile.userId) : undefined;
    return user?.name || 'Unassigned';
  };

  const websiteOptions = useMemo(() => {
    const present = new Set(db.businesses.map((business) => db.leadMeta[business.id]?.websiteStatus || 'NONE'));
    const ordered: WebsiteStatus[] = ['NONE', 'OUTDATED', 'WORKING', 'BROKEN', 'UNDER_CONSTRUCTION'];
    return ordered.filter((status) => status === 'NONE' || status === 'OUTDATED' || status === 'WORKING' || present.has(status));
  }, [db.businesses, db.leadMeta]);

  const stageOptions = useMemo(() => {
    return Array.from(new Set(db.businesses.map((business) => business.status)));
  }, [db.businesses]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return db.businesses.filter((business) => {
      const meta = db.leadMeta[business.id];
      const websiteStatus = meta?.websiteStatus || 'NONE';
      const haystack = `${business.name} ${business.city || ''} ${business.location || ''}`.toLowerCase();
      if (needle && !haystack.includes(needle)) return false;
      if (websiteFilter !== 'ALL' && websiteStatus !== websiteFilter) return false;
      if (stageFilter !== 'ALL' && business.status !== stageFilter) return false;
      return true;
    });
  }, [db.businesses, db.leadMeta, query, websiteFilter, stageFilter]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search business or city"
          aria-label="Search business or city"
          className="min-w-[12rem] flex-1 px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs"
        />
        <select
          value={websiteFilter}
          onChange={(e) => setWebsiteFilter(e.target.value as 'ALL' | WebsiteStatus)}
          aria-label="Website status filter"
          className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs"
        >
          <option value="ALL">All websites</option>
          {websiteOptions.map((status) => (
            <option key={status} value={status}>{WEBSITE_LABELS[status]}</option>
          ))}
        </select>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as 'ALL' | BusinessStatus)}
          aria-label="Pipeline stage filter"
          className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs"
        >
          <option value="ALL">All stages</option>
          {stageOptions.map((status) => (
            <option key={status} value={status}>{titleCaseEnum(status)}</option>
          ))}
        </select>
      </div>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-x-auto max-w-full">
        <table className="w-full min-w-[44rem] text-xs text-left border-separate border-spacing-0">
          <thead className="text-[#8C7F73] uppercase text-[10px]">
            <tr>
              <th className="p-3 align-middle sticky top-0 z-[1] bg-[var(--gs-surface-solid)] border-b border-[var(--gs-divider)]">Business & Location</th>
              <th className="p-3 align-middle sticky top-0 z-[1] bg-[var(--gs-surface-solid)] border-b border-[var(--gs-divider)]">Assigned Freelancer</th>
              <th className="p-3 align-middle sticky top-0 z-[1] bg-[var(--gs-surface-solid)] border-b border-[var(--gs-divider)]">Website Gap</th>
              <th className="p-3 align-middle sticky top-0 z-[1] bg-[var(--gs-surface-solid)] border-b border-[var(--gs-divider)]">Pipeline Stage</th>
              <th className="p-3 align-middle sticky top-0 z-[1] bg-[var(--gs-surface-solid)] border-b border-[var(--gs-divider)]">Demo</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-[#8C7F73]">No leads match these filters.</td>
              </tr>
            ) : rows.map((business) => {
              const meta = db.leadMeta[business.id];
              const websiteStatus = meta?.websiteStatus || 'NONE';
              const demo = db.demos.find((item) => item.businessId === business.id && item.status === 'PUBLISHED')
                || db.demos.find((item) => item.businessId === business.id);
              return (
                <tr key={business.id} className="border-t border-[#241E19]">
                  <td className="p-3 align-middle">
                    <div className="font-semibold">{business.name}</div>
                    <div className="text-[11px] text-[#8C7F73]">{business.location}</div>
                  </td>
                  <td className="p-3 align-middle">{freelancerName(meta?.freelancerId)}</td>
                  <td className="p-3 align-middle whitespace-nowrap">
                    <Badge tone={websiteTone(websiteStatus)}>{WEBSITE_LABELS[websiteStatus]}</Badge>
                  </td>
                  <td className="p-3 align-middle whitespace-nowrap">
                    <Badge tone={stageTone(business.status)}>{titleCaseEnum(business.status)}</Badge>
                  </td>
                  <td className="p-3 align-middle whitespace-nowrap">
                    {demo?.status === 'PUBLISHED' ? (
                      <Link to={`/demo/${demo.slug}`} target="_blank" className="inline-flex items-center gap-1 text-[#68D391] hover:underline">
                        <ExternalLink className="w-3.5 h-3.5" /> /demo/{demo.slug}
                      </Link>
                    ) : demo ? (
                      <span className="text-[11px] text-[#8C7F73]">/demo/{demo.slug}</span>
                    ) : (
                      <span className="text-[11px] text-[#8C7F73]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminProjectsPage: React.FC = () => {
  const db = useDb();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Marketplace Projects</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        {db.projects.map((p) => (
          <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div><div className="font-semibold">{p.title}</div><div className="text-[#8C7F73]">{p.milestones.length} milestones</div></div>
            <div className="flex items-center gap-2"><Badge tone={p.status === 'COMPLETED' ? 'success' : 'info'}>{p.status}</Badge><span className="font-mono font-bold">{formatMoney(p.price, p.currency)}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminReviewsPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  return (
    <div className="space-y-2">
      <p className="text-xs text-[#8C7F73]">Hiding a review removes it from the freelancer's public profile and rating.</p>
      {db.reviews.map((r) => (
        <div key={r.id} className="rounded-xl bg-[#181512] border border-[#2B241D] px-3 py-2.5 flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <strong>{r.rating}★</strong>
              <Badge tone={r.hidden ? 'danger' : 'success'}>{r.hidden ? 'Hidden' : 'Visible'}</Badge>
            </div>
            <p className="text-[#C4B5A5] leading-snug">{r.text}</p>
          </div>
          <button
            onClick={() => { adminService.toggleReviewHidden(r.id); toast(r.hidden ? 'Review restored' : 'Review hidden', 'info'); }}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-[#241E19] cursor-pointer"
          >
            {r.hidden ? 'Restore' : 'Hide'}
          </button>
        </div>
      ))}
    </div>
  );
};

export const AdminRankingsPage: React.FC = () => {
  useDb();
  const list = freelancerService.listAll(true);
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Ranking Management</h2>
      <p className="text-xs text-[#8C7F73]">Formula: rating × 14 + completedProjects (max 20) + experience (max 10) + verified (10) + admin boost.</p>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        {list.map((f, idx) => (
          <div key={f.profile.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span><strong>#{idx + 1}</strong> {f.user.name} · Score <span className="font-mono text-[#E07A5F]">{f.rankScore}</span></span>
            <label className="flex items-center gap-2">
              Boost:
              <input type="number" value={f.profile.rankBoost} onChange={(e) => adminService.setFreelancerRankBoost(f.profile.id, Number(e.target.value))} className="w-20 px-2 py-1 rounded bg-[#12100E] border border-[#332A22]" />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const db = useDb();
  const [name, setName] = useState('');
  const [type, setType] = useState<'SKILL' | 'BUSINESS_CATEGORY'>('SKILL');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New name..." className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs" />
        <select value={type} onChange={(e) => setType(e.target.value as 'SKILL' | 'BUSINESS_CATEGORY')} className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs">
          <option value="SKILL">Skill</option>
          <option value="BUSINESS_CATEGORY">Business Category</option>
        </select>
        <button onClick={() => { adminService.addSkillCategory(name, type); setName(''); }} className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="grid md:grid-cols-2 gap-4 items-stretch">
        {(['SKILL', 'BUSINESS_CATEGORY'] as const).map((t) => (
          <div key={t} className="h-full rounded-2xl bg-[#181512] border border-[#2B241D] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#8C7F73]">{CATEGORY_LABELS[t]}</div>
            <div className="flex flex-wrap gap-1.5">
              {db.skillCategories.filter((c) => c.type === t).map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#241E19] text-xs">
                  {c.name}
                  <button onClick={() => adminService.removeSkillCategory(c.id)} className="text-[#8C7F73] hover:text-red-300 cursor-pointer" aria-label={`Remove ${c.name}`}><Trash2 className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminPaymentsPage: React.FC = () => {
  const db = useDb();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Payments Overview (Mock)</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        {db.invoices.map((i) => (
          <div key={i.id} className="p-4 flex justify-between text-xs">
            <span>{i.invoiceNumber} · {i.clientName}</span>
            <span className="flex items-center gap-2"><Badge tone={i.status === 'PAID' ? 'success' : 'warning'}>{i.status}</Badge><span className="font-mono font-bold">{formatMoney(i.total, i.currency)}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminReportsPage: React.FC = () => {
  useDb();
  const m = getAdminMetrics();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Reports & Activity Snapshot</h2>
      <SnapshotBars
        bars={[
          { label: 'Leads', val: m.totalLeads },
          { label: 'Demos', val: m.publishedDemos },
          { label: 'Open Requests', val: m.openRequirements },
          { label: 'Projects', val: m.activeProjects + m.completedProjects },
          { label: 'Reviews', val: m.totalReviews },
        ]}
      />
    </div>
  );
};

export const AdminDisputesPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  return (
    <div>
      {db.disputes.length === 0 ? (
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-8 text-center text-xs text-[#8C7F73]">No disputes reported.</div>
      ) : (
        <div className="space-y-2">
          {db.disputes.map((d) => (
            <div key={d.id} className="rounded-xl bg-[#181512] border border-[#2B241D] px-4 py-3 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-semibold">{d.reason}</div>
                <div className="text-[#8C7F73]">Status: {d.status}</div>
              </div>
              {d.status === 'OPEN' && (
                <button onClick={() => { adminService.resolveDispute(d.id, 'Resolved by admin'); toast('Dispute resolved', 'success'); }} className="shrink-0 px-3 py-1.5 rounded bg-[#68D391] text-[#12100E] font-bold cursor-pointer">Resolve</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MODERATION_TABS = [
  { id: 'customers', label: 'Customers' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'disputes', label: 'Disputes' },
] as const;

type ModerationTab = (typeof MODERATION_TABS)[number]['id'];

export const AdminUsersModerationPage: React.FC = () => {
  const [tab, setTab] = useState<ModerationTab>('customers');
  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-[5] -mt-1 py-1 bg-[var(--gs-bg)]">
        <div role="tablist" aria-label="Moderation sections" className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#181512] border border-[#2B241D]">
          {MODERATION_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === item.id ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[var(--gs-text-heading)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'customers' && <AdminCustomersPage />}
      {tab === 'reviews' && <AdminReviewsPage />}
      {tab === 'disputes' && <AdminDisputesPage />}
    </div>
  );
};

export const AdminGovernancePage: React.FC = () => <AdminSettingsPage />;

export const AdminSettingsPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  const w = db.scoringWeights;
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <h3 className="text-sm font-semibold">Global Opportunity Scoring Weights</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {(Object.keys(w) as Array<keyof typeof w>).map((k) => (
            <label key={k} className="space-y-1 text-xs">
              <div className="flex justify-between gap-3">
                <span>{humanizeKey(k)}</span>
                <span className="font-mono tabular-nums text-[#E07A5F]">{w[k]}</span>
              </div>
              <input type="range" min={0} max={50} value={w[k]} onChange={(e) => adminService.updateScoringWeights({ ...w, [k]: Number(e.target.value) })} className="w-full accent-[#E07A5F]" />
            </label>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        <div className="p-5">
          <h3 className="text-sm font-semibold">Mock invoices</h3>
          <p className="text-xs text-[#8C7F73] mt-1">Read-only payment records from the shared mock database.</p>
        </div>
        {db.invoices.map((i) => (
          <div key={i.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <span>{i.invoiceNumber} · {i.clientName}</span>
            <span className="flex items-center gap-2 shrink-0">
              <Badge tone={i.status === 'PAID' ? 'success' : 'warning'}>{i.status}</Badge>
              <span className="font-mono font-bold tabular-nums">{formatMoney(i.total, i.currency)}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] px-5 py-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold">Reset mock database</div>
          <div className="text-xs text-[#8C7F73]">Restores seed users, leads, demos, requirements, proposals, and projects.</div>
        </div>
        <div className="shrink-0 flex items-center justify-end gap-2">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg border border-[var(--gs-border)] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => { resetDb(); setConfirmReset(false); toast('Mock database reset!', 'success'); }}
                className="px-3 py-1.5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs font-semibold cursor-pointer"
              >
                Confirm reset
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

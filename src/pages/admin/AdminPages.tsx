import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Trash2, Plus, ExternalLink } from 'lucide-react';
import { useDb, resetDb } from '../../services/mockDb.ts';
import { adminService, getAdminMetrics } from '../../services/adminService.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { useToast } from '../../hooks/useToast.tsx';
import { Badge, StatCard, formatMoney } from '../../components/ui/index.tsx';

export const AdminOverviewPage: React.FC = () => {
  useDb();
  const m = getAdminMetrics();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold">Platform Overview</h2>
        <p className="text-xs text-[#8C7F73]">Live metrics from the shared mock database.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard label="Freelancers" value={m.totalFreelancers} sub={`${m.verifiedFreelancers} verified`} />
        <StatCard label="Customers" value={m.totalCustomers} />
        <StatCard label="External Leads" value={m.totalLeads} />
        <StatCard label="Published Demos" value={m.publishedDemos} />
        <StatCard label="Open Requests" value={m.openRequirements} />
        <StatCard label="Active Projects" value={m.activeProjects} />
        <StatCard label="Completed Projects" value={m.completedProjects} />
        <StatCard label="Reviews" value={m.totalReviews} />
        <StatCard label="Marketplace Volume" value={formatMoney(m.grossVolume, 'PKR')} />
        <StatCard label="Open Disputes" value={m.openDisputes} />
      </div>
    </div>
  );
};

export const AdminFreelancersPage: React.FC = () => {
  useDb();
  const { toast } = useToast();
  const list = freelancerService.listAll(true);
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Freelancers Management</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#14110E] text-[#8C7F73] uppercase text-[10px]">
            <tr><th className="p-3">Developer</th><th className="p-3">Status</th><th className="p-3">Verified</th><th className="p-3">Rank</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[#241E19]">
            {list.map((f) => (
              <tr key={f.profile.id}>
                <td className="p-3"><div className="font-semibold">{f.user.name}</div><div className="text-[11px] text-[#8C7F73]">{f.user.email}</div></td>
                <td className="p-3"><Badge tone={f.user.status === 'ACTIVE' ? 'success' : f.user.status === 'SUSPENDED' ? 'danger' : 'warning'}>{f.user.status}</Badge></td>
                <td className="p-3">{f.profile.verified ? <Badge tone="success">Yes</Badge> : <Badge tone="neutral">No</Badge>}</td>
                <td className="p-3 font-mono">{f.rankScore}</td>
                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                  <button onClick={() => { adminService.setFreelancerVerified(f.profile.id, !f.profile.verified); toast('Verification updated', 'success'); }} className="px-2.5 py-1 rounded bg-[#241E19] hover:bg-[#332A22] cursor-pointer">{f.profile.verified ? 'Unverify' : 'Verify'}</button>
                  <button onClick={() => { adminService.setUserStatus(f.user.id, f.user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'); toast('Status updated', 'info'); }} className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 cursor-pointer">{f.user.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const db = useDb();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Registered Customers</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        {db.customers.map((c) => {
          const u = db.users.find((x) => x.id === c.userId);
          const reqCount = db.requirements.filter((r) => r.customerId === c.id).length;
          return (
            <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div><div className="font-semibold">{u?.name || c.companyName || 'Customer'}</div><div className="text-[#8C7F73]">{c.companyName || 'Individual'} · {c.location} · {reqCount} requirements</div></div>
              {u && (
                <button onClick={() => adminService.setUserStatus(u.id, u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED')} className="px-3 py-1 rounded bg-[#241E19] cursor-pointer">
                  {u.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminLeadsPage: React.FC = () => {
  const db = useDb();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">External Business Leads Monitor (Read-only)</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#14110E] text-[#8C7F73] uppercase text-[10px]">
            <tr><th className="p-3">Business</th><th className="p-3">Owner</th><th className="p-3">Website</th><th className="p-3">Stage</th></tr>
          </thead>
          <tbody className="divide-y divide-[#241E19]">
            {db.businesses.map((b) => {
              const m = db.leadMeta[b.id];
              return (
                <tr key={b.id}>
                  <td className="p-3"><div className="font-semibold">{b.name}</div><div className="text-[11px] text-[#8C7F73]">{b.location}</div></td>
                  <td className="p-3 font-mono text-[11px]">{m?.freelancerId || 'fp-1'}</td>
                  <td className="p-3"><Badge>{m?.websiteStatus || 'NONE'}</Badge></td>
                  <td className="p-3"><Badge tone="info">{b.status}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminDemosPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Demo Websites Monitor</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
        {db.demos.length === 0 ? <div className="p-6 text-xs text-[#8C7F73]">No demos yet.</div> : db.demos.map((d) => (
          <div key={d.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="font-semibold">/demo/{d.slug}</div>
              <div className="text-[#8C7F73]">{d.versions.length} version(s) · {d.status}</div>
            </div>
            <div className="flex items-center gap-2">
              {d.status === 'PUBLISHED' && (
                <>
                  <Link to={`/demo/${d.slug}`} target="_blank" className="flex items-center gap-1 text-[#68D391] hover:underline"><ExternalLink className="w-3.5 h-3.5" /> Open</Link>
                  <button onClick={() => { adminService.unpublishDemo(d.id); toast('Demo unpublished', 'info'); }} className="px-2.5 py-1 rounded bg-red-500/15 text-red-300 cursor-pointer">Unpublish</button>
                </>
              )}
            </div>
          </div>
        ))}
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
  useDb();
  const db = useDb();
  const { toast } = useToast();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Review Moderation</h2>
      <p className="text-xs text-[#8C7F73]">Hiding a review removes it from the freelancer's public profile and rating.</p>
      <div className="space-y-2">
        {db.reviews.map((r) => (
          <div key={r.id} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2"><strong>{r.rating}★</strong><Badge tone={r.hidden ? 'danger' : 'success'}>{r.hidden ? 'Hidden' : 'Visible'}</Badge></div>
              <p className="text-[#C4B5A5]">{r.text}</p>
            </div>
            <button onClick={() => { adminService.toggleReviewHidden(r.id); toast(r.hidden ? 'Review restored' : 'Review hidden', 'info'); }} className="px-3 py-1.5 rounded-lg bg-[#241E19] cursor-pointer">
              {r.hidden ? 'Restore' : 'Hide'}
            </button>
          </div>
        ))}
      </div>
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
      <h2 className="text-lg font-bold">Skills & Business Categories</h2>
      <div className="flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New name..." className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs" />
        <select value={type} onChange={(e) => setType(e.target.value as any)} className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs">
          <option value="SKILL">Skill</option>
          <option value="BUSINESS_CATEGORY">Business Category</option>
        </select>
        <button onClick={() => { adminService.addSkillCategory(name, type); setName(''); }} className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {(['SKILL', 'BUSINESS_CATEGORY'] as const).map((t) => (
          <div key={t} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 space-y-2">
            <div className="text-xs font-semibold uppercase text-[#8C7F73]">{t.replace('_', ' ')}</div>
            <div className="flex flex-wrap gap-1.5">
              {db.skillCategories.filter((c) => c.type === t).map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#241E19] text-xs">
                  {c.name}
                  <button onClick={() => adminService.removeSkillCategory(c.id)} className="text-[#8C7F73] hover:text-red-300 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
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
  const bars = [
    { label: 'Leads', val: m.totalLeads },
    { label: 'Demos', val: m.publishedDemos },
    { label: 'Requirements', val: m.openRequirements },
    { label: 'Projects', val: m.activeProjects + m.completedProjects },
    { label: 'Reviews', val: m.totalReviews },
  ];
  const max = Math.max(1, ...bars.map((b) => b.val));
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Reports & Activity Snapshot</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-6 space-y-4">
        {bars.map((b) => (
          <div key={b.label} className="space-y-1">
            <div className="flex justify-between text-xs"><span>{b.label}</span><span className="font-mono font-bold text-[#E07A5F]">{b.val}</span></div>
            <div className="h-3 rounded-full bg-[#241E19] overflow-hidden"><div className="h-full bg-[#E07A5F]" style={{ width: `${(b.val / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminDisputesPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Disputes</h2>
      {db.disputes.length === 0 ? (
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-8 text-center text-xs text-[#8C7F73]">No disputes reported.</div>
      ) : (
        db.disputes.map((d) => (
          <div key={d.id} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 flex justify-between items-center text-xs">
            <div><div className="font-semibold">{d.reason}</div><div className="text-[#8C7F73]">Status: {d.status}</div></div>
            {d.status === 'OPEN' && <button onClick={() => { adminService.resolveDispute(d.id, 'Resolved by admin'); toast('Dispute resolved', 'success'); }} className="px-3 py-1.5 rounded bg-[#68D391] text-[#12100E] font-bold cursor-pointer">Resolve</button>}
          </div>
        ))
      )}
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const db = useDb();
  const { toast } = useToast();
  const w = db.scoringWeights;
  return (
    <div className="space-y-5 max-w-3xl">
      <h2 className="text-lg font-bold">Platform Settings</h2>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-4">
        <h3 className="text-sm font-semibold">Global Opportunity Scoring Weights</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {(Object.keys(w) as Array<keyof typeof w>).map((k) => (
            <label key={k} className="space-y-1 text-xs">
              <div className="flex justify-between"><span className="capitalize">{k}</span><span className="font-mono text-[#E07A5F]">{w[k]}</span></div>
              <input type="range" min={0} max={50} value={w[k]} onChange={(e) => adminService.updateScoringWeights({ ...w, [k]: Number(e.target.value) })} className="w-full accent-[#E07A5F]" />
            </label>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Reset Mock Database</div>
          <div className="text-xs text-[#8C7F73]">Restores all seed users, leads, demos, requirements, proposals, and projects.</div>
        </div>
        <button onClick={() => { resetDb(); toast('Mock database reset!', 'success'); }} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-500/20 text-red-200 border border-red-500/30 text-xs font-semibold cursor-pointer">
          <RotateCcw className="w-3.5 h-3.5" /> Reset Data
        </button>
      </div>
    </div>
  );
};

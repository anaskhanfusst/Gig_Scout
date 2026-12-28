import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Globe, Send, Briefcase, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService } from '../../services/leadService.ts';
import { crmService } from '../../services/crmService.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { StatCard, Badge, EmptyState, formatMoney } from '../../components/ui/index.tsx';

export const FreelancerDashboardPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;

  const leads = leadService.listForFreelancer(fpId);
  const savedLeads = leads.filter((l) => l.meta.saved);
  const demos = db.demos.filter((d) => d.freelancerId === fpId);
  const published = demos.filter((d) => d.status === 'PUBLISHED');
  const sentEmails = leads.filter((l) => l.business.pitch?.status === 'SENT');
  const interested = leads.filter((l) => l.business.status === 'RESPONDED');
  const converted = leads.filter((l) => l.business.status === 'CONVERTED');
  const myProjects = db.projects.filter((p) => p.freelancerId === fpId);
  const activeProjects = myProjects.filter((p) => p.status === 'ACTIVE');
  const completedProjects = myProjects.filter((p) => p.status === 'COMPLETED');
  const openReqs = db.requirements.filter((r) => r.status === 'OPEN' && (r.visibility === 'PUBLIC' || r.invitedFreelancerIds.includes(fpId)));
  const earnings = crmService.getEarningsSummary(fpId);
  const profileView = freelancerService.getById(fpId);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold">Welcome back, {session?.user.name.split(' ')[0]}</h2>
          <p className="text-xs text-[#8C7F73] mt-0.5">External leads and registered platform customers are tracked separately.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/f/discover')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">
            <Compass className="w-3.5 h-3.5" /> Find Businesses
          </button>
          <button onClick={() => navigate('/f/marketplace')} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F1915] border border-[#332A22] text-xs font-medium cursor-pointer">
            <Briefcase className="w-3.5 h-3.5 text-[#E07A5F]" /> {openReqs.length} Customer Requests
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider gs-section-label">Type A · External Business Leads</h3>
          <Badge tone="neutral">No registration needed</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Discovered" value={leads.length} onClick={() => navigate('/f/discover')} />
          <StatCard label="Saved Leads" value={savedLeads.length} onClick={() => navigate('/f/leads')} />
          <StatCard label="Demos Built" value={demos.length} sub={`${published.length} published`} onClick={() => navigate('/f/studio')} />
          <StatCard label="Pitches Sent" value={sentEmails.length} onClick={() => navigate('/f/leads')} />
          <StatCard label="Replied" value={interested.length} onClick={() => navigate('/f/leads')} />
          <StatCard highlight label="Converted" value={converted.length} onClick={() => navigate('/f/clients')} />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider gs-section-label">Type B · Platform Customers & Business</h3>
          {profileView && <Badge tone="accent">Rank Score: {profileView.rankScore}</Badge>}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Open Requests" value={openReqs.length} sub="Marketplace inbox" onClick={() => navigate('/f/marketplace')} />
          <StatCard label="Active Projects" value={activeProjects.length} sub={`${completedProjects.length} completed`} onClick={() => navigate('/f/projects')} />
          <StatCard label="Total Revenue" value={formatMoney(earnings.totalPaid, 'PKR')} sub="Paid invoices & milestones" onClick={() => navigate('/f/earnings')} />
          <StatCard highlight label="Pending Payments" value={formatMoney(earnings.totalPending, 'PKR')} onClick={() => navigate('/f/earnings')} />
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Saved Leads</h3>
            <button onClick={() => navigate('/f/leads')} className="text-xs text-[#E07A5F] flex items-center gap-1 cursor-pointer">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {savedLeads.length === 0 ? (
            <EmptyState
              icon={<Compass className="w-5 h-5" />}
              title="No saved leads yet"
              description="Search a city and category to discover local businesses without websites."
              action={
                <button onClick={() => navigate('/f/discover')} className="px-3.5 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">
                  Discover Businesses
                </button>
              }
            />
          ) : (
            <div className="space-y-2">
              {savedLeads.slice(0, 4).map(({ business, meta, computedScore }) => (
                <div key={business.id} className="flex items-center justify-between p-3 rounded-xl bg-[#201B16] border border-[#2B241D]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{business.name}</div>
                    <div className="text-[11px] text-[#8C7F73] truncate">{business.category} · {business.city}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge tone={business.hasWebsite && meta.websiteStatus !== 'NONE' ? 'success' : 'warning'}>
                      {business.hasWebsite && meta.websiteStatus !== 'NONE' ? 'Has Website' : 'No Website'}
                    </Badge>
                    <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full gs-pill-accent">{computedScore}</span>
                    <button onClick={() => navigate(`/f/studio/${business.id}`)} className="p-1.5 rounded-lg hover:bg-[#2B241D] text-[#C4B5A5] cursor-pointer" title="Open in Studio">
                      <Globe className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => navigate(`/f/leads/${business.id}`)} className="p-1.5 rounded-lg hover:bg-[#2B241D] text-[#C4B5A5] cursor-pointer" title="Open in My Leads">
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Latest Customer Requests</h3>
            <button onClick={() => navigate('/f/marketplace')} className="text-xs text-[#E07A5F] flex items-center gap-1 cursor-pointer">
              Marketplace <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {openReqs.length === 0 ? (
            <EmptyState icon={<Briefcase className="w-5 h-5" />} title="No open requests" description="New customer requirements will appear here automatically." />
          ) : (
            <div className="space-y-2">
              {openReqs.slice(0, 4).map((r) => {
                const targetTab = r.visibility === 'INVITED' ? 'invited' : 'broadcasted';
                return (
                  <button
                    key={r.id}
                    onClick={() => navigate(`/f/marketplace?tab=${targetTab}&requestId=${encodeURIComponent(r.id)}`)}
                    className="w-full text-left p-3 rounded-xl bg-[#201B16] hover:bg-[#26201A] border border-[#2B241D] cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{r.title}</span>
                      <Badge tone="accent">{r.visibility}</Badge>
                    </div>
                    <div className="text-[11px] text-[#8C7F73] mt-1">
                      {formatMoney(r.budgetMin, r.currency)} – {formatMoney(r.budgetMax, r.currency)} · Due {r.deadline}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

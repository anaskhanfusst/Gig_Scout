import React from 'react';
import { 
  Building2, 
  Globe, 
  MessageSquare, 
  Users, 
  ArrowRight, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { Business, PlatformSettings, BusinessStatus } from '../types.ts';

interface DashboardViewProps {
  businesses: Business[];
  settings: PlatformSettings;
  onSelectBusiness: (business: Business) => void;
  onViewSite: (business: Business) => void;
  onNavigateTab: (tab: any) => void;
  onStartRun: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  businesses,
  settings,
  onSelectBusiness,
  onViewSite,
  onNavigateTab,
  onStartRun
}) => {
  // Compute real metrics from businesses
  const totalTracked = businesses.length;
  const sitesLive = businesses.filter(b => b.status === 'DEPLOYED' || b.status === 'OUTREACH_SENT' || b.status === 'RESPONDED' || b.status === 'CONVERTED').length;
  const repliesWaiting = businesses.filter(b => b.status === 'RESPONDED' && b.needsAction).length;
  const customersWon = businesses.filter(b => b.status === 'CONVERTED').length;

  // Pipeline stage breakdown
  const stages: { label: string; status: BusinessStatus; count: number }[] = [
    { label: 'FOUND', status: 'FOUND', count: businesses.filter(b => b.status === 'FOUND').length },
    { label: 'GATHERED', status: 'GATHERED', count: businesses.filter(b => b.status === 'GATHERED').length },
    { label: 'BUILT', status: 'BUILT', count: businesses.filter(b => b.status === 'BUILT').length },
    { label: 'DEPLOYED', status: 'DEPLOYED', count: businesses.filter(b => b.status === 'DEPLOYED').length },
    { label: 'OUTREACH SENT', status: 'OUTREACH_SENT', count: businesses.filter(b => b.status === 'OUTREACH_SENT').length },
    { label: 'RESPONDED', status: 'RESPONDED', count: businesses.filter(b => b.status === 'RESPONDED').length },
    { label: 'CONVERTED', status: 'CONVERTED', count: businesses.filter(b => b.status === 'CONVERTED').length },
    { label: 'CLOSED', status: 'CLOSED', count: businesses.filter(b => b.status === 'CLOSED').length },
  ];

  const recentBusinesses = [...businesses].slice(0, 7);

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      {/* Top Welcome Title */}
      <div>
        <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Dashboard</h2>
        <p className="text-xs text-[#9E9084] mt-1">
          Your pipeline at a glance — live from your own database.
        </p>
      </div>

      {/* 4 Big Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Businesses Tracked */}
        <div 
          onClick={() => onNavigateTab('pipeline')}
          className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 hover:border-[#3D3328] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#8C7F73]">
            <span className="font-mono text-[11px] uppercase tracking-wider">Total in system</span>
            <Building2 className="w-4 h-4 text-[#C4A482] group-hover:text-[#E07A5F] transition-colors" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[#F4EBD9] font-mono tabular-nums">{totalTracked}</span>
          </div>
          <p className="text-xs text-[#C4B5A5] font-medium mt-1 uppercase tracking-wider text-[11px]">Businesses Tracked</p>
        </div>

        {/* Card 2: Sites Live */}
        <div 
          onClick={() => onNavigateTab('website-studio')}
          className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 hover:border-[#3D3328] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#8C7F73]">
            <span className="font-mono text-[11px] uppercase tracking-wider">Edge published</span>
            <Globe className="w-4 h-4 text-[#E07A5F]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[#E07A5F] font-mono tabular-nums">{sitesLive}</span>
          </div>
          <p className="text-xs text-[#E07A5F] font-medium mt-1 uppercase tracking-wider text-[11px]">Sites Live</p>
        </div>

        {/* Card 3: Replies Waiting */}
        <div 
          onClick={() => onNavigateTab('inbox')}
          className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 hover:border-[#3D3328] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#8C7F73]">
            <span className="font-mono text-[11px] uppercase tracking-wider">Hot leads</span>
            <MessageSquare className="w-4 h-4 text-[#D4A373] group-hover:text-[#E07A5F] transition-colors" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[#F4EBD9] font-mono tabular-nums">{repliesWaiting}</span>
          </div>
          <p className="text-xs text-[#C4B5A5] font-medium mt-1 uppercase tracking-wider text-[11px]">Replies Waiting on You</p>
        </div>

        {/* Card 4: Customers Won */}
        <div 
          onClick={() => onNavigateTab('clients')}
          className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 hover:border-[#3D3328] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#8C7F73]">
            <span className="font-mono text-[11px] uppercase tracking-wider">Closed revenue</span>
            <Users className="w-4 h-4 text-[#68D391]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[#68D391] font-mono tabular-nums">{customersWon}</span>
          </div>
          <p className="text-xs text-[#68D391] font-medium mt-1 uppercase tracking-wider text-[11px]">Customers Won</p>
        </div>
      </div>

      {/* Pipeline Right Now - Stage Bar */}
      <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#F4EBD9] tracking-wide">Pipeline right now</h3>
            <p className="text-xs text-[#8C7F73]">each business counted once, at its current stage</p>
          </div>
          <button 
            onClick={() => onNavigateTab('pipeline')}
            className="text-xs text-[#E07A5F] hover:text-[#F4EBD9] flex items-center gap-1 font-medium transition-colors"
          >
            <span>View Kanban</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grid of stages */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2">
          {stages.map((st) => (
            <div 
              key={st.label} 
              className="p-3 rounded-lg bg-[#14110E] border border-[#26201B] flex flex-col items-center justify-center text-center"
            >
              <span className="text-2xl font-bold font-mono tabular-nums text-[#F4EBD9]">
                {st.count}
              </span>
              <span className="text-[10px] font-mono tracking-tight text-[#8C7F73] mt-1 uppercase">
                {st.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gemini Model Limits / Platform Usage */}
      <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrandLogo className="w-4 h-4" />
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Gemini 3.8 Intelligence Usage</h3>
          </div>
          <span className="text-xs font-mono text-[#8C7F73]">Shared with agency autonomous runners</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 5-hour limit */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#C4B5A5] font-medium">5-hour quota</span>
              <span className="font-mono text-[#8C7F73]">24% used · resets 14:22</span>
            </div>
            <div className="h-2 w-full bg-[#12100E] rounded-full overflow-hidden border border-[#26211C]">
              <div className="h-full bg-gradient-to-r from-[#D4A373] to-[#E07A5F] rounded-full w-[24%]" />
            </div>
          </div>

          {/* Weekly limit */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#C4B5A5] font-medium">Weekly throughput</span>
              <span className="font-mono text-[#8C7F73]">38% used · resets Fri 18:17</span>
            </div>
            <div className="h-2 w-full bg-[#12100E] rounded-full overflow-hidden border border-[#26211C]">
              <div className="h-full bg-gradient-to-r from-[#D4A373] to-[#E07A5F] rounded-full w-[38%]" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Businesses Table */}
      <div className="bg-[#181512] border border-[#2B241D] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#26211C] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F4EBD9]">Recent businesses</h3>
          <button 
            onClick={() => onNavigateTab('pipeline')}
            className="text-xs text-[#E07A5F] hover:underline font-medium"
          >
            View all ({businesses.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14110E] text-[#8C7F73] font-mono text-[11px] uppercase tracking-wider border-b border-[#26211C]">
              <tr>
                <th className="py-3 px-5">Business</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4">Where</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Site</th>
                <th className="py-3 px-5 text-right">Last Heard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#241F1A]">
              {recentBusinesses.map((b) => (
                <tr 
                  key={b.id}
                  onClick={() => onSelectBusiness(b)}
                  className="hover:bg-[#1E1915] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5 font-medium text-[#F4EBD9] group-hover:text-[#E07A5F] transition-colors">
                    {b.name}
                  </td>
                  <td className="py-3.5 px-4 text-[#C4B5A5]">
                    {b.category}
                  </td>
                  <td className="py-3.5 px-4 text-[#8C7F73]">
                    {b.location}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold tracking-wide uppercase ${
                      b.status === 'CONVERTED'
                        ? 'bg-[#183626] text-[#68D391] border border-[#22543D]'
                        : b.status === 'RESPONDED'
                        ? 'bg-[#3D2817] text-[#E07A5F] border border-[#593922]'
                        : b.status === 'OUTREACH_SENT'
                        ? 'bg-[#29221C] text-[#D4A373] border border-[#3D3328]'
                        : 'bg-[#1C1814] text-[#A89A8C] border border-[#2B241D]'
                    }`}>
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewSite(b);
                      }}
                      className="text-[#E07A5F] hover:underline flex items-center gap-1 font-mono text-[11px]"
                    >
                      <span>View site</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono text-[11px] text-[#8C7F73]">
                    {b.lastRepliedAt ? (
                      <span className={b.needsAction ? 'text-[#E07A5F] font-semibold' : ''}>
                        {b.lastRepliedAt}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

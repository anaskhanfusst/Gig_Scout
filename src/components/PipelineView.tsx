import React, { useState } from 'react';
import { 
  ExternalLink, 
  Search, 
  Filter, 
  ChevronRight, 
  Star,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { Business, BusinessStatus } from '../types.ts';

interface PipelineViewProps {
  businesses: Business[];
  onSelectBusiness: (business: Business) => void;
  onViewSite: (business: Business) => void;
  selectedBusinessId?: string;
}

export const PipelineView: React.FC<PipelineViewProps> = ({
  businesses,
  onSelectBusiness,
  onViewSite,
  selectedBusinessId
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBusinesses = businesses.filter((b) => {
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchesSearch = 
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const filterTabs: { id: string; label: string }[] = [
    { id: 'ALL', label: 'All statuses' },
    { id: 'RESPONDED', label: 'Responded' },
    { id: 'CONVERTED', label: 'Converted' },
    { id: 'OUTREACH_SENT', label: 'Outreach Sent' },
    { id: 'DEPLOYED', label: 'Deployed' },
    { id: 'BUILT', label: 'Built' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Pipeline</h2>
          <p className="text-xs text-[#9E9084] mt-1">
            Every business Gig Scout is working for you. Click one for details.
          </p>
        </div>
        <div className="text-xs font-mono text-[#8C7F73]">
          <span className="text-[#F4EBD9] font-bold">{businesses.length}</span> businesses total
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        {/* Segmented Filter Control */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#181512] border border-[#2B241D] rounded-lg">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#E07A5F] text-[#12100E] font-bold shadow-sm'
                  : 'text-[#9E9084] hover:text-[#F4EBD9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search business, city, trade..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F]"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-[#181512] border border-[#2B241D] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14110E] text-[#8C7F73] font-mono text-[11px] uppercase tracking-wider border-b border-[#26211C]">
              <tr>
                <th className="py-3 px-5">Business</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4">Where</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Site</th>
                <th className="py-3 px-5 text-right">Last Reply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#241F1A]">
              {filteredBusinesses.map((b) => {
                const isSelected = selectedBusinessId === b.id;
                return (
                  <tr 
                    key={b.id}
                    onClick={() => onSelectBusiness(b)}
                    className={`transition-colors cursor-pointer group ${
                      isSelected ? 'bg-[#261E18]' : 'hover:bg-[#1E1915]'
                    }`}
                  >
                    <td className="py-3.5 px-5 font-medium text-[#F4EBD9] group-hover:text-[#E07A5F] transition-colors">
                      <div className="flex items-center gap-2">
                        <span>{b.name}</span>
                        {b.needsAction && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E07A5F]" title="Needs human review" />
                        )}
                      </div>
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
                          {b.lastRepliedAt} {b.needsAction ? '— needs you' : ''}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

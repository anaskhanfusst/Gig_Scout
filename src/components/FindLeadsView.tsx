import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Star, 
  Phone, 
  Globe, 
  Sparkles, 
  Check, 
  ArrowRight,
  Filter,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { Business, LeadStream } from '../types.ts';

interface FindLeadsViewProps {
  onDiscover: (category: string, location: string, stream: LeadStream) => Promise<void>;
  discoveredList: Business[];
  onBuildSite: (business: Business) => void;
  onKeepSelected: (businesses: Business[]) => void;
  isSearching: boolean;
}

export const FindLeadsView: React.FC<FindLeadsViewProps> = ({
  onDiscover,
  discoveredList,
  onBuildSite,
  onKeepSelected,
  isSearching
}) => {
  const [category, setCategory] = useState('cafés');
  const [location, setLocation] = useState('Las Vegas, NV');
  const [selectedStream, setSelectedStream] = useState<LeadStream>('NO_WEBSITE');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!category || !location) return;
    onDiscover(category, location, selectedStream);
  };

  const handleRandomPick = () => {
    const locations = ['Rawalpindi, PK', 'Islamabad, PK', 'Las Vegas, NV', 'Harrogate, UK', 'Lahore, PK', 'Cambridge, UK'];
    const categories = ['cafés', 'aesthetic clinics', 'car detailing', 'plumbers', 'artisan bakeries', 'dental suites'];
    const randLoc = locations[Math.floor(Math.random() * locations.length)];
    const randCat = categories[Math.floor(Math.random() * categories.length)];
    setLocation(randLoc);
    setCategory(randCat);
    onDiscover(randCat, randLoc, selectedStream);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const selectAll = () => {
    if (selectedIds.size === discoveredList.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(discoveredList.map((b) => b.id)));
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-6xl mx-auto">
      {/* Hero Search Box */}
      <div className="text-center py-6 max-w-2xl mx-auto space-y-4">
        <h2 className="text-3xl font-bold text-[#F4EBD9] tracking-tight font-serif">
          Where should Gig Scout look?
        </h2>
        <p className="text-xs text-[#9E9084] max-w-lg mx-auto leading-relaxed">
          Gig Scout reads a town's economy and finds the businesses with no website. Pick a place, or let Gig Scout choose the next town worth working.
        </p>

        {/* Input Fields */}
        <form onSubmit={handleSearch} className="pt-2 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Kind of business, e.g. plumbers, cafés, dental"
                className="w-full px-4 py-3 rounded-xl bg-[#181512] border border-[#2B241D] text-sm text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F] transition-all"
              />
            </div>
            <div className="relative">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="A town or area, e.g. Rawalpindi, Kettering"
                className="w-full px-4 py-3 rounded-xl bg-[#181512] border border-[#2B241D] text-sm text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F] transition-all"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSearching}
              className="px-6 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-md shadow-[#E07A5F]/20 flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isSearching ? `Scanning ${location}...` : `Find ${category || 'businesses'}`}</span>
            </button>
            <button
              type="button"
              onClick={handleRandomPick}
              className="px-5 py-2.5 rounded-xl bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[#C4B5A5] text-xs font-medium transition-all flex items-center gap-2 cursor-pointer"
            >
              <BrandLogo className="w-4 h-4" />
              <span>Let Gig Scout pick</span>
            </button>
          </div>
        </form>

        {/* Territory shortcuts */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-[#8C7F73]">
          <span className="font-mono text-[10px] uppercase">Popular:</span>
          {['Rawalpindi, PK', 'Islamabad, PK', 'Las Vegas, NV', 'Harrogate, UK', 'Lahore, PK'].map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => {
                setLocation(loc);
                onDiscover(category, loc, selectedStream);
              }}
              className="hover:text-[#E07A5F] text-[11px] underline underline-offset-4 decoration-[#2B241D] transition-colors"
            >
              {loc}
            </button>
          ))}
        </div>

        {/* Filter criteria line */}
        <p className="text-[11px] font-mono text-[#8C7F73] pt-1">
          Only showing businesses rated 4+ with 10+ reviews · <span className="text-[#C4B5A5] underline cursor-pointer">change</span>
        </p>
      </div>

      {/* Discovered Results Header */}
      {discoveredList.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#26211C]">
            <div>
              <h3 className="text-base font-semibold text-[#F4EBD9]">
                Found: {category} in {location}
              </h3>
              <p className="text-xs text-[#8C7F73]">
                Searching with Google Places. Keep the ones you want, and they will join your pipeline.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={selectAll}
                className="text-xs font-mono text-[#C4B5A5] hover:text-[#F4EBD9] transition-colors"
              >
                {selectedIds.size === discoveredList.length ? 'Deselect all' : 'Switch all'}
              </button>
              <button
                onClick={() => {
                  const toKeep = discoveredList.filter((b) => selectedIds.has(b.id));
                  onKeepSelected(toKeep.length > 0 ? toKeep : discoveredList);
                }}
                className="px-4 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm"
              >
                Keep {selectedIds.size > 0 ? `${selectedIds.size} of ${discoveredList.length}` : `all ${discoveredList.length}`}
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discoveredList.map((b) => {
              const isSelected = selectedIds.has(b.id);
              return (
                <div
                  key={b.id}
                  onClick={() => toggleSelect(b.id)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#221B16] border-[#E07A5F]'
                      : 'bg-[#181512] border-[#2B241D] hover:border-[#3D3328]'
                  }`}
                >
                  <div>
                    {/* Top row: Name & NO WEBSITE tag */}
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-[#F4EBD9] leading-snug">
                        {b.name}
                      </h4>
                      <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#2A1D16] text-[#E07A5F] border border-[#E07A5F]/30 uppercase">
                        NO WEBSITE
                      </span>
                    </div>

                    {/* Address & category */}
                    <p className="text-xs text-[#8C7F73] mt-1 line-clamp-1">{b.address}</p>
                    <p className="text-xs text-[#C4B5A5] mt-0.5">{b.category}</p>

                    {/* Rating & Phone */}
                    <div className="flex items-center gap-4 mt-4 text-xs font-mono">
                      <div className="flex items-center gap-1 text-[#E07A5F]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-bold text-[#F4EBD9]">{b.rating}</span>
                        <span className="text-[#8C7F73]">({b.reviewCount} reviews)</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#8C7F73]">
                        <Phone className="w-3 h-3" />
                        <span>{b.phone}</span>
                      </div>
                    </div>

                    {/* Opportunity Score breakdown */}
                    <div className="mt-3 p-2.5 rounded bg-[#14110E] border border-[#26201B] text-[11px] text-[#C4B5A5] leading-relaxed">
                      <span className="font-mono text-[#E07A5F] font-bold mr-1">{b.opportunityScore}/100</span>
                      {b.scoreBreakdown.rationale}
                    </div>
                  </div>

                  {/* Bottom Action */}
                  <div className="mt-5 pt-3 border-t border-[#26211C] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#8C7F73]">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        isSelected ? 'bg-[#E07A5F] border-[#E07A5F]' : 'border-[#4D3F33]'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-[#12100E] stroke-[3]" />}
                      </div>
                      <span>Select</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuildSite(b);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#29221C] hover:bg-[#3D3228] text-[#F4EBD9] text-xs font-medium transition-colors border border-[#3D3228] flex items-center gap-1.5"
                    >
                      <BrandLogo className="w-3.5 h-3.5" />
                      <span>Build their site</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

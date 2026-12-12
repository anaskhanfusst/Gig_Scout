import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  CheckSquare,
  Square,
  BookmarkCheck,
  Globe,
  Send,
  Info,
  LayoutGrid,
  List,
  Star,
  Map as MapIcon,
  Radar,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo.tsx';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import {
  leadService,
  computeOpportunityScore,
  resolveGeoCenter,
  type EnrichedLead,
  type LatLng,
} from '../../services/leadService.ts';
import type { BusinessStatus } from '../../types/index.ts';
import { Badge, EmptyState, ErrorState, LoadingSkeleton, Modal } from '../../components/ui/index.tsx';
import { MapDiscoveryPanel } from '../../components/discovery/MapDiscoveryPanel.tsx';
import { AiLeadChatPanel } from '../../components/discovery/AiLeadChatPanel.tsx';

const WS_TONE: Record<string, 'warning' | 'danger' | 'info' | 'success' | 'neutral'> = {
  NONE: 'warning',
  BROKEN: 'danger',
  UNDER_CONSTRUCTION: 'danger',
  OUTDATED: 'info',
  WORKING: 'success',
};

const SOURCE_BADGE: Record<string, { label: string; tone: 'info' | 'warning' | 'success' | 'neutral' }> = {
  FILTER: { label: 'Radius Filter', tone: 'neutral' },
  MAP_RADIUS: { label: 'Map Radius', tone: 'info' },
  MAP_TWO_POINT: { label: 'A → B Zone', tone: 'warning' },
  AI_CHAT: { label: 'AI Pick', tone: 'success' },
};

type DiscoveryMode = 'FILTER' | 'MAP' | 'AI_CHAT';

export const DiscoverBusinessesPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;

  const [discoveryMode, setDiscoveryMode] = useState<DiscoveryMode>('FILTER');
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('Lahore');
  const [area, setArea] = useState('DHA');
  const [category, setCategory] = useState('Restaurants');
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [mapCenter, setMapCenter] = useState<LatLng>(() => {
    const p = resolveGeoCenter('Pakistan', 'Lahore', 'DHA');
    return { lat: p.lat, lng: p.lng };
  });

  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scoreModalBizId, setScoreModalBizId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'score' | 'rating' | 'reviews' | 'distance'>('score');
  const [latestResultIds, setLatestResultIds] = useState<string[] | null>(null);
  const [latestSearchSummary, setLatestSearchSummary] = useState<string | null>(null);
  const [resultScope, setResultScope] = useState<'LATEST' | 'ALL'>('ALL');

  const categories = db.skillCategories.filter((c) => c.type === 'BUSINESS_CATEGORY').map((c) => c.name);
  const allLeads = leadService.listForFreelancer(fpId);

  const visibleLeads =
    resultScope === 'LATEST' && latestResultIds
      ? allLeads.filter((l) => latestResultIds.includes(l.business.id))
      : allLeads;

  const sorted = [...visibleLeads].sort((a, b) => {
    if (sortBy === 'rating') return b.business.rating - a.business.rating;
    if (sortBy === 'reviews') return b.business.reviewCount - a.business.reviewCount;
    if (sortBy === 'distance') return (a.meta.distanceKm ?? 999) - (b.meta.distanceKm ?? 999);
    return b.computedScore - a.computedScore;
  });

  const applyDiscoveryResults = (leads: EnrichedLead[], summary: string) => {
    setLatestResultIds(leads.map((l) => l.business.id));
    setLatestSearchSummary(summary);
    setResultScope('LATEST');
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setError(null);
    try {
      const res = await leadService.searchBusinesses(fpId, {
        country,
        city,
        area,
        category,
        radiusKm,
      });
      setMapCenter(res.center);
      const areaText = area ? `${area}, ${city}` : city;
      applyDiscoveryResults(
        res.leads,
        `${res.leads.length} ${category === 'All' ? 'businesses' : category} within ${res.radiusKm} km of ${areaText}`
      );
      toast(`Found ${res.leads.length} businesses within ${res.radiusKm} km of ${areaText}`, 'success');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleMapRadiusSearch = async (params: {
    center: LatLng;
    radiusKm: number;
    category: string;
    areaLabel?: string;
    country?: string;
    city?: string;
  }) => {
    setSearching(true);
    setError(null);
    try {
      const res = await leadService.searchByMapRadius(fpId, params);
      setMapCenter(res.center);
      applyDiscoveryResults(
        res.leads,
        `Map Radius: ${res.leads.length} businesses within ${res.radiusKm} km of ${res.areaLabel}`
      );
      toast(`Found ${res.leads.length} businesses within ${res.radiusKm} km on map`, 'success');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleMapTwoPointSearch = async (params: {
    pointA: LatLng;
    pointB: LatLng;
    mode: 'CORRIDOR' | 'BOX';
    corridorKm: number;
    category: string;
  }) => {
    setSearching(true);
    setError(null);
    try {
      const res = await leadService.searchByMapTwoPoints(fpId, params);
      applyDiscoveryResults(
        res.leads,
        `Map A → B (${res.spanKm} km): ${res.leads.length} businesses in ${res.areaLabel}`
      );
      toast(`Found ${res.leads.length} businesses between Point A & Point B (${res.spanKm} km)`, 'success');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const toggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = sorted.map((l) => l.business.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSaveSelected = async () => {
    if (selectedIds.length === 0) return;
    await leadService.saveSelectedLeads(selectedIds);
    toast(`Saved ${selectedIds.length} selected lead(s) to My Leads`, 'success');
    setSelectedIds([]);
  };

  const handleSaveSingle = async (businessId: string) => {
    await leadService.saveSelectedLeads([businessId]);
    toast('Saved lead to My Leads', 'success');
  };

  const handleSaveMany = async (businessIds: string[]) => {
    if (businessIds.length === 0) return;
    await leadService.saveSelectedLeads(businessIds);
    toast(`Saved ${businessIds.length} AI-recommended lead(s) to My Leads`, 'success');
  };

  const scoreLead = scoreModalBizId ? leadService.getById(scoreModalBizId) : null;
  const breakdown = scoreLead ? computeOpportunityScore(scoreLead.business, scoreLead.meta, db.scoringWeights) : null;
  const allVisibleSelected = sorted.length > 0 && sorted.every((l) => selectedIds.includes(l.business.id));

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      {/* Discovery Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-[#181512] border border-[#2B241D]">
          <button
            type="button"
            onClick={() => setDiscoveryMode('FILTER')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              discoveryMode === 'FILTER'
                ? 'bg-[#E07A5F] text-[#12100E] shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Category & KM Range
          </button>
          <button
            type="button"
            onClick={() => setDiscoveryMode('MAP')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              discoveryMode === 'MAP'
                ? 'bg-[#E07A5F] text-[#12100E] shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Map Search (Radius / 2-Point)
          </button>
          <button
            type="button"
            onClick={() => setDiscoveryMode('AI_CHAT')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              discoveryMode === 'AI_CHAT'
                ? 'bg-[#E07A5F] text-[#12100E] shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
          >
            <BrandLogo className="w-4 h-4" tone={discoveryMode === 'AI_CHAT' ? 'dark' : 'brand'} />
            AI Lead Finder Chat
          </button>
        </div>

        <div className="text-[11px] text-[#8C7F73] flex items-center gap-1.5">
          <Radar className="w-3.5 h-3.5 text-[#E07A5F]" />
          <span>Freelancer Discovery · Sample Local Geo Data</span>
        </div>
      </div>

      {/* Mode 1: Category + KM Radius Filter Bar */}
      {discoveryMode === 'FILTER' && (
        <form
          onSubmit={handleSearch}
          className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] text-[#8C7F73] mb-1">Country</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
              >
                <option>Pakistan</option>
                <option>United States</option>
                <option>United Kingdom</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7F73] mb-1">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
                placeholder="Lahore"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7F73] mb-1">Area / Neighborhood</label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
                placeholder="DHA"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7F73] mb-1">Business Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
              >
                <option>All</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#8C7F73] mb-1">Range (KM)</label>
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-mono text-[#E07A5F]"
              >
                <option value={1}>Within 1 km</option>
                <option value={2}>Within 2 km</option>
                <option value={3}>Within 3 km</option>
                <option value={5}>Within 5 km</option>
                <option value={10}>Within 10 km</option>
                <option value={15}>Within 15 km</option>
                <option value={25}>Within 25 km</option>
                <option value={50}>Within 50 km</option>
              </select>
            </div>
            <button
              disabled={searching}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <Search className="w-3.5 h-3.5" /> {searching ? 'Searching...' : 'Search Businesses'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#241E19] text-[11px] text-[#8C7F73]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Quick KM Range:</span>
              {[1, 3, 5, 10, 25].map((km) => (
                <button
                  key={km}
                  type="button"
                  onClick={() => setRadiusKm(km)}
                  className={`px-2 py-0.5 rounded font-mono cursor-pointer transition-colors ${
                    radiusKm === km
                      ? 'bg-[#E07A5F]/20 text-[#E07A5F] border border-[#E07A5F]/40 font-bold'
                      : 'bg-[#12100E] text-[#9E9084] border border-[#2B241D] hover:text-[#F4EBD9]'
                  }`}
                >
                  {km} km
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDiscoveryMode('MAP')}
                className="text-[#D4A373] hover:text-[#E07A5F] inline-flex items-center gap-1 cursor-pointer"
              >
                <MapIcon className="w-3 h-3" /> Pick on Map instead
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setDiscoveryMode('AI_CHAT')}
                className="text-[#E07A5F] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <BrandLogo className="w-3.5 h-3.5" /> Ask AI Chat
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Mode 2: Interactive Map Discovery (Radius Circle + 2-Point A->B) */}
      {discoveryMode === 'MAP' && (
        <MapDiscoveryPanel
          categories={categories}
          leads={visibleLeads}
          selectedIds={selectedIds}
          searching={searching}
          initialCenter={mapCenter}
          initialCategory={category}
          initialRadiusKm={radiusKm}
          onToggleSelect={toggle}
          onSaveLead={handleSaveSingle}
          onOpenStudio={(id) => navigate(`/f/studio/${id}`)}
          onSearchRadius={handleMapRadiusSearch}
          onSearchTwoPoints={handleMapTwoPointSearch}
        />
      )}

      {/* Mode 3: AI Conversational Lead Finder */}
      {discoveryMode === 'AI_CHAT' && (
        <AiLeadChatPanel
          freelancerId={fpId}
          selectedIds={selectedIds}
          onToggleSelect={toggle}
          onSaveLead={handleSaveSingle}
          onSaveMany={handleSaveMany}
          onOpenStudio={(id) => navigate(`/f/studio/${id}`)}
          onLeadsDiscovered={(leads, summary) => {
            applyDiscoveryResults(leads, summary);
          }}
        />
      )}

      {error && <ErrorState message={error} onRetry={() => handleSearch({ preventDefault() {} } as any)} />}

      {/* Results Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#9E9084]">
          {latestResultIds && (
            <div className="inline-flex rounded-lg bg-[#181512] border border-[#2B241D] p-0.5">
              <button
                type="button"
                onClick={() => setResultScope('LATEST')}
                className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                  resultScope === 'LATEST'
                    ? 'bg-[#E07A5F] text-[#12100E] font-bold'
                    : 'text-[#9E9084] hover:text-[#F4EBD9]'
                }`}
              >
                Latest Search ({latestResultIds.length})
              </button>
              <button
                type="button"
                onClick={() => setResultScope('ALL')}
                className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                  resultScope === 'ALL'
                    ? 'bg-[#E07A5F] text-[#12100E] font-bold'
                    : 'text-[#9E9084] hover:text-[#F4EBD9]'
                }`}
              >
                All Discovered ({allLeads.length})
              </button>
            </div>
          )}

          <span>
            {resultScope === 'LATEST' && latestSearchSummary
              ? latestSearchSummary
              : `${sorted.length} businesses`}
          </span>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-lg bg-[#181512] border border-[#2B241D] text-xs text-[#F4EBD9]"
          >
            <option value="score">Sort: Opportunity score</option>
            <option value="distance">Sort: Nearest (KM)</option>
            <option value="rating">Sort: Rating</option>
            <option value="reviews">Sort: Reviews</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <button
            onClick={handleSaveSelected}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#68D391] text-[#12100E] text-xs font-bold cursor-pointer"
          >
            <BookmarkCheck className="w-4 h-4" /> Save {selectedIds.length} Selected to My Leads
          </button>
        )}
      </div>

      {searching ? (
        <LoadingSkeleton rows={4} />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title="No businesses discovered yet"
          description="Use Category & KM Range, pick an area or 2 points on the Map, or chat with AI Lead Finder to discover top local leads."
        />
      ) : (
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#14110E] text-[#8C7F73] uppercase text-[10px] tracking-wider border-b border-[#2B241D]">
                <tr>
                  <th className="p-3 w-10">
                    <button
                      type="button"
                      onClick={toggleSelectAllVisible}
                      className="text-[#E07A5F] cursor-pointer"
                      aria-label="Select all visible businesses"
                    >
                      {allVisibleSelected ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4 text-[#6F6358]" />
                      )}
                    </button>
                  </th>
                  <th className="p-3">Business</th>
                  <th className="p-3">Distance</th>
                  <th className="p-3">Rating</th>
                  <th className="p-3">Website</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#241E19]">
                {sorted.map(({ business, meta, computedScore }) => {
                  const checked = selectedIds.includes(business.id);
                  const src = meta.discoveryMethod ? SOURCE_BADGE[meta.discoveryMethod] : null;
                  return (
                    <tr key={business.id} className="hover:bg-[#1E1915]">
                      <td className="p-3">
                        <button
                          onClick={() => toggle(business.id)}
                          className="text-[#E07A5F] cursor-pointer"
                          aria-label={`Select ${business.name}`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4" />
                          ) : (
                            <Square className="w-4 h-4 text-[#6F6358]" />
                          )}
                        </button>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-[#F4EBD9]">{business.name}</span>
                          {src && <Badge tone={src.tone}>{src.label}</Badge>}
                        </div>
                        <div className="text-[11px] text-[#8C7F73]">
                          {business.category} · {business.location}
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap font-mono text-[11px] text-[#D4A373]">
                        {typeof meta.distanceKm === 'number' ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#E07A5F]" />
                            {meta.distanceKm} km
                          </span>
                        ) : (
                          <span className="text-[#6F6358]">—</span>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                          {business.rating.toFixed(1)} ({business.reviewCount})
                        </span>
                      </td>
                      <td className="p-3">
                        <Badge tone={WS_TONE[meta.websiteStatus] || 'neutral'}>{meta.websiteStatus}</Badge>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => setScoreModalBizId(business.id)}
                          className="inline-flex items-center gap-1 font-mono font-bold text-[#E07A5F] hover:underline cursor-pointer"
                        >
                          {computedScore}/100 <Info className="w-3 h-3" />
                        </button>
                      </td>
                      <td className="p-3">
                        {meta.saved ? <Badge tone="success">Saved</Badge> : <Badge tone="neutral">New</Badge>}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                        {!meta.saved && (
                          <button
                            onClick={() => handleSaveSingle(business.id)}
                            className="px-2.5 py-1 rounded bg-[#68D391]/15 hover:bg-[#68D391]/25 text-[#68D391] border border-[#68D391]/30 cursor-pointer"
                          >
                            Save
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/f/studio/${business.id}`)}
                          className="px-2.5 py-1 rounded bg-[#241E19] hover:bg-[#332A22] text-[#F4EBD9] cursor-pointer"
                        >
                          Demo
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {scoreLead && breakdown && (
        <Modal title={`Opportunity Score — ${scoreLead.business.name}`} onClose={() => setScoreModalBizId(null)}>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#201B16] border border-[#2B241D]">
              <div>
                <div className="text-xs text-[#8C7F73]">Weighted Digital Opportunity Score</div>
                <div className="text-[11px] text-[#C4B5A5] mt-0.5">Configurable in Settings / Admin</div>
              </div>
              <div className="text-3xl font-bold font-mono text-[#E07A5F]">{breakdown.total}</div>
            </div>
            <div className="space-y-2">
              {breakdown.factors.map((f) => (
                <div key={f.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>
                      {f.label} <span className="text-[#8C7F73]">· {f.note}</span>
                    </span>
                    <span className="font-mono font-semibold">
                      {f.points}/{f.max}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#2B241D] overflow-hidden">
                    <div
                      className="h-full bg-[#E07A5F]"
                      style={{ width: `${f.max ? Math.min(100, (f.points / f.max) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export const MyLeadsPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const [filterStatus, setFilterStatus] = useState<'ALL' | BusinessStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const leads = leadService
    .listSaved(fpId)
    .filter((l) => (filterStatus === 'ALL' ? true : l.business.status === filterStatus))
    .filter((l) => !search.trim() || l.business.name.toLowerCase().includes(search.toLowerCase()) || l.business.city.toLowerCase().includes(search.toLowerCase()));

  const handleBulk = async (status: BusinessStatus) => {
    await leadService.bulkUpdateStatus(selected, status);
    toast(`Updated ${selected.length} lead(s) to ${status}`, 'success');
    setSelected([]);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search saved leads..." className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs w-56" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as any)} className="px-3 py-2 rounded-lg bg-[#181512] border border-[#2B241D] text-xs">
            <option value="ALL">All statuses</option>
            {(['GATHERED', 'BUILT', 'DEPLOYED', 'OUTREACH_SENT', 'RESPONDED', 'CONVERTED', 'CLOSED'] as BusinessStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {selected.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#9E9084]">{selected.length} selected:</span>
            <button onClick={() => handleBulk('OUTREACH_SENT')} className="px-2.5 py-1.5 rounded-lg bg-[#241E19] border border-[#332A22] cursor-pointer">Mark Sent</button>
            <button onClick={() => handleBulk('CLOSED')} className="px-2.5 py-1.5 rounded-lg bg-[#241E19] border border-[#332A22] cursor-pointer">Close</button>
          </div>
        )}
      </div>

      {leads.length === 0 ? (
        <EmptyState
          icon={<BookmarkCheck className="w-5 h-5" />}
          title="No saved leads match"
          description="Select businesses from Find Businesses to build your target list."
          action={<button onClick={() => navigate('/f/discover')} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Find Businesses</button>}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {leads.map(({ business, meta, computedScore }) => {
            const checked = selected.includes(business.id);
            return (
              <div key={business.id} className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button onClick={() => setSelected((p) => (p.includes(business.id) ? p.filter((x) => x !== business.id) : [...p, business.id]))} className="mt-0.5 cursor-pointer">
                      {checked ? <CheckSquare className="w-4 h-4 text-[#E07A5F]" /> : <Square className="w-4 h-4 text-[#6F6358]" />}
                    </button>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{business.name}</div>
                      <div className="text-[11px] text-[#8C7F73]">{business.category} · {business.location}</div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#E07A5F] shrink-0">{computedScore}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{business.status}</Badge>
                  <Badge tone={WS_TONE[meta.websiteStatus] || 'neutral'}>{meta.websiteStatus}</Badge>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#241E19] mt-auto">
                  <button onClick={() => navigate(`/f/studio/${business.id}`)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#241E19] hover:bg-[#332A22] text-xs font-medium cursor-pointer">
                    <Globe className="w-3.5 h-3.5 text-[#E07A5F]" /> Studio
                  </button>
                  <button onClick={() => navigate(`/f/outreach/${business.id}`)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">
                    <Send className="w-3.5 h-3.5" /> Outreach
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const PipelinePage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const [view, setView] = useState<'kanban' | 'list'>('kanban');

  const cols: BusinessStatus[] = ['GATHERED', 'BUILT', 'DEPLOYED', 'OUTREACH_SENT', 'RESPONDED', 'CONVERTED'];
  const saved = leadService.listSaved(fpId);

  const move = async (bizId: string, status: BusinessStatus) => {
    await leadService.updateStatus(bizId, status);
    toast(`Moved to ${status}`, 'success');
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#8C7F73]">Track external business leads from selection to conversion.</p>
        <div className="flex rounded-lg bg-[#181512] border border-[#2B241D] p-0.5">
          <button onClick={() => setView('kanban')} className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${view === 'kanban' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'text-[#9E9084]'}`}>
            <LayoutGrid className="w-3.5 h-3.5" /> Board
          </button>
          <button onClick={() => setView('list')} className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${view === 'list' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'text-[#9E9084]'}`}>
            <List className="w-3.5 h-3.5" /> List
          </button>
        </div>
      </div>

      {saved.length === 0 ? (
        <EmptyState title="Pipeline is empty" description="Save leads from Find Businesses to move them across stages." action={<button onClick={() => navigate('/f/discover')} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Find Businesses</button>} />
      ) : view === 'kanban' ? (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {cols.map((status) => {
            const items = saved.filter((l) => l.business.status === status);
            return (
              <div key={status} className="w-64 shrink-0 rounded-2xl bg-[#181512] border border-[#2B241D] p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-mono uppercase text-[#C4B5A5]">{status.replace('_', ' ')}</span>
                  <Badge>{items.length}</Badge>
                </div>
                {items.map(({ business, computedScore }) => (
                  <div key={business.id} className="p-3 rounded-xl bg-[#201B16] border border-[#2B241D] space-y-2">
                    <div className="flex justify-between gap-2">
                      <span className="text-xs font-semibold leading-tight">{business.name}</span>
                      <span className="text-[11px] font-mono text-[#E07A5F]">{computedScore}</span>
                    </div>
                    <div className="text-[10px] text-[#8C7F73]">{business.city}</div>
                    <select
                      value={business.status}
                      onChange={(e) => move(business.id, e.target.value as BusinessStatus)}
                      className="w-full px-2 py-1 rounded bg-[#14110E] border border-[#332A22] text-[10px]"
                    >
                      {cols.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] divide-y divide-[#241E19]">
          {saved.map(({ business, computedScore }) => (
            <div key={business.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">{business.name}</div>
                <div className="text-xs text-[#8C7F73]">{business.category} · {business.location}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#E07A5F]">Score {computedScore}</span>
                <select value={business.status} onChange={(e) => move(business.id, e.target.value as BusinessStatus)} className="px-2.5 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs">
                  {cols.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

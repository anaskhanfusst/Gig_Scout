import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Check, 
  Star, 
  ExternalLink, 
  Eye, 
  ArrowRight, 
  Copy, 
  Bookmark, 
  Layers, 
  Palette, 
  BookOpen, 
  Tag, 
  Clock, 
  ShieldCheck, 
  ChevronRight, 
  Share2, 
  FolderGit2, 
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { 
  LibraryWebsite, 
  ReusableComponent, 
  DesignSystem, 
  KnowledgeItem, 
  TemplateStatus,
  WebsiteLibraryType
} from '../types.ts';

export type LibrarySubTab = 
  | 'all'
  | 'starter'
  | 'clients'
  | 'demos'
  | 'components'
  | 'design-systems'
  | 'knowledge'
  | 'categories'
  | 'favorites'
  | 'archived';

interface WebsiteLibraryViewProps {
  websites: LibraryWebsite[];
  components: ReusableComponent[];
  designSystems: DesignSystem[];
  knowledgeItems: KnowledgeItem[];
  onOpenPreview: (website: LibraryWebsite) => void;
  onOpenDemoPresentation: (website: LibraryWebsite) => void;
  onUseAsStartingPoint: (website: LibraryWebsite) => void;
  onToggleFavorite: (websiteId: string) => void;
  onUpdateStatus: (websiteId: string, status: TemplateStatus) => void;
  onOpenCompareModal: (selectedTemplates: LibraryWebsite[]) => void;
  onOpenResponsiveAudit?: (website: LibraryWebsite) => void;
}

export const WebsiteLibraryView: React.FC<WebsiteLibraryViewProps> = ({
  websites,
  components,
  designSystems,
  knowledgeItems,
  onOpenPreview,
  onOpenDemoPresentation,
  onUseAsStartingPoint,
  onToggleFavorite,
  onUpdateStatus,
  onOpenCompareModal,
  onOpenResponsiveAudit,
}) => {
  const [subTab, setSubTab] = useState<LibrarySubTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());

  const categories = [
    'ALL',
    'Restaurants',
    'Cafes',
    'Car Showrooms',
    'Salons and Beauty Businesses',
    'E-commerce',
    'Medical Clinics',
    'Gyms and Fitness Centers',
    'Real Estate Agencies',
    'Professional Services'
  ];

  // Filtering logic
  const filteredWebsites = websites.filter((w) => {
    // Sub-tab filter
    if (subTab === 'starter' && w.type !== 'STARTER_TEMPLATE') return false;
    if (subTab === 'clients' && w.type !== 'CLIENT_WEBSITE') return false;
    if (subTab === 'demos' && w.type !== 'DEMO_WEBSITE') return false;
    if (subTab === 'favorites' && !w.isFavorite) return false;
    if (subTab === 'archived' && w.status !== 'ARCHIVED') return false;
    if (subTab !== 'archived' && w.status === 'ARCHIVED') return false;

    // Category filter
    if (selectedCategory !== 'ALL' && w.industry !== selectedCategory) return false;

    // Status filter
    if (statusFilter !== 'ALL' && w.status !== statusFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = w.name.toLowerCase().includes(q);
      const matchBiz = w.businessName.toLowerCase().includes(q);
      const matchInd = w.industry.toLowerCase().includes(q);
      const matchTags = w.tags?.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchBiz && !matchInd && !matchTags) return false;
    }

    return true;
  });

  const toggleCompare = (id: string) => {
    const next = new Set(compareIds);
    if (next.has(id)) next.delete(id);
    else {
      if (next.size >= 3) {
        alert('You can compare up to 3 templates at once.');
        return;
      }
      next.add(id);
    }
    setCompareIds(next);
  };

  const handleLaunchComparison = () => {
    const selected = websites.filter((w) => compareIds.has(w.id));
    if (selected.length < 2) {
      alert('Please select at least 2 templates to compare.');
      return;
    }
    onOpenCompareModal(selected);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">
              Website Library & Template Ecosystem
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2A1D16] text-[#E07A5F] border border-[#E07A5F]/30 font-bold uppercase">
              AI Knowledge Core
            </span>
          </div>
          <p className="text-xs text-[#9E9084] mt-1 max-w-2xl leading-relaxed">
            Continuously growing archive of reference websites, design systems, and reusable UI components. Every website generated informs future architectural synthesis.
          </p>
        </div>

        {/* Global Stats Counter */}
        <div className="flex items-center gap-4 text-xs font-mono text-[#8C7F73]">
          <div>
            <span className="text-[#F4EBD9] font-bold text-sm">{websites.length}</span> Websites
          </div>
          <span>·</span>
          <div>
            <span className="text-[#E07A5F] font-bold text-sm">{components.length}</span> Components
          </div>
          <span>·</span>
          <div>
            <span className="text-[#68D391] font-bold text-sm">{designSystems.length}</span> Design Systems
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#181512] border border-[#2B241D] rounded-xl overflow-x-auto">
        {[
          { id: 'all' as LibrarySubTab, label: 'All Websites', count: websites.length },
          { id: 'starter' as LibrarySubTab, label: 'Starter Templates', count: websites.filter(w => w.type === 'STARTER_TEMPLATE').length },
          { id: 'clients' as LibrarySubTab, label: 'Client Websites', count: websites.filter(w => w.type === 'CLIENT_WEBSITE').length },
          { id: 'components' as LibrarySubTab, label: 'Reusable Components', count: components.length },
          { id: 'design-systems' as LibrarySubTab, label: 'Design Systems', count: designSystems.length },
          { id: 'knowledge' as LibrarySubTab, label: 'AI Knowledge Base', count: knowledgeItems.length },
          { id: 'favorites' as LibrarySubTab, label: 'Favorites', count: websites.filter(w => w.isFavorite).length },
          { id: 'archived' as LibrarySubTab, label: 'Archived', count: websites.filter(w => w.status === 'ARCHIVED').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#E07A5F] text-[#12100E] font-bold shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
              subTab === tab.id ? 'bg-[#12100E] text-[#E07A5F]' : 'bg-[#261F1A] text-[#8C7F73]'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* VIEW: WEBSITES (ALL / STARTER / CLIENTS / FAVORITES / ARCHIVED) */}
      {(subTab === 'all' || subTab === 'starter' || subTab === 'clients' || subTab === 'favorites' || subTab === 'archived') && (
        <div className="space-y-6">
          {/* Filter Bar & Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Industry Category Filter */}
            <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-md text-xs transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#2B231D] text-[#E07A5F] border border-[#E07A5F]/40 font-semibold'
                      : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search & Layout View Switcher */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates or tags..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#181512] border border-[#2B241D] text-xs text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F]"
                />
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-[#181512] p-1 rounded-lg border border-[#2B241D]">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1 rounded ${viewMode === 'grid' ? 'bg-[#2B231D] text-[#E07A5F]' : 'text-[#8C7F73]'}`}
                  title="Grid view"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1 rounded ${viewMode === 'list' ? 'bg-[#2B231D] text-[#E07A5F]' : 'text-[#8C7F73]'}`}
                  title="List view"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Floating Comparison Action Bar */}
          {compareIds.size > 0 && (
            <div className="p-3.5 rounded-xl bg-[#211A14] border border-[#E07A5F]/40 flex items-center justify-between text-xs animate-in fade-in">
              <div className="flex items-center gap-2 text-[#F4EBD9]">
                <CheckCircle2 className="w-4 h-4 text-[#E07A5F]" />
                <span>
                  <strong>{compareIds.size} templates selected</strong> for side-by-side design comparison
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCompareIds(new Set())}
                  className="px-3 py-1 text-xs text-[#8C7F73] hover:text-[#F4EBD9]"
                >
                  Clear
                </button>
                <button
                  onClick={handleLaunchComparison}
                  className="px-4 py-1.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Compare Architecture</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Cards Grid Mode */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWebsites.map((tpl) => {
                const isCompared = compareIds.has(tpl.id);
                return (
                  <div
                    key={tpl.id}
                    className="bg-[#181512] border border-[#2B241D] hover:border-[#3D3328] rounded-xl overflow-hidden transition-all flex flex-col justify-between group shadow-md"
                  >
                    <div>
                      {/* Thumbnail Header */}
                      <div className="h-44 relative overflow-hidden bg-[#241F1A]">
                        <img
                          src={tpl.thumbnailUrl}
                          alt={tpl.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                            tpl.status === 'RECOMMENDED'
                              ? 'bg-[#183626] text-[#68D391] border border-[#22543D]'
                              : tpl.status === 'APPROVED'
                              ? 'bg-[#2A1D16] text-[#E07A5F] border border-[#E07A5F]/40'
                              : 'bg-black/60 text-[#C4B5A5] border border-[#3D3228]'
                          }`}>
                            {tpl.status}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onToggleFavorite(tpl.id)}
                              className="p-1 rounded bg-black/60 hover:bg-black/90 text-[#F4EBD9] transition-colors"
                              title="Toggle Favorite"
                            >
                              <Star className={`w-3.5 h-3.5 ${tpl.isFavorite ? 'fill-[#E07A5F] text-[#E07A5F]' : 'text-[#8C7F73]'}`} />
                            </button>
                            <label 
                              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                                isCompared ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'bg-black/60 text-[#C4B5A5]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isCompared}
                                onChange={() => toggleCompare(tpl.id)}
                                className="sr-only"
                              />
                              <span>Compare</span>
                            </label>
                          </div>
                        </div>

                        {/* Bottom Thumbnail Overlay */}
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                          <span className="text-[11px] font-mono text-[#D4A373]">
                            v{tpl.version} · {tpl.designSystem.name}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#68D391]">
                            ★ {tpl.qualityScore}/100
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-3 text-xs">
                        <div>
                          <h4 className="font-serif font-bold text-base text-[#F4EBD9] group-hover:text-[#E07A5F] transition-colors">
                            {tpl.name}
                          </h4>
                          <p className="text-[#8C7F73] text-[11px] mt-0.5">
                            {tpl.industry} · {tpl.subcategory}
                          </p>
                        </div>

                        {/* Color swatches strip */}
                        <div className="flex items-center gap-1.5 py-1">
                          <div
                            className="w-4 h-4 rounded-full border border-black/30"
                            style={{ backgroundColor: tpl.designSystem.colorPalette.primary }}
                            title={`Primary: ${tpl.designSystem.colorPalette.primary}`}
                          />
                          <div
                            className="w-4 h-4 rounded-full border border-black/30"
                            style={{ backgroundColor: tpl.designSystem.colorPalette.accent }}
                            title={`Accent: ${tpl.designSystem.colorPalette.accent}`}
                          />
                          <div
                            className="w-4 h-4 rounded-full border border-black/30"
                            style={{ backgroundColor: tpl.designSystem.colorPalette.secondary }}
                            title={`Secondary: ${tpl.designSystem.colorPalette.secondary}`}
                          />
                          <span className="text-[10px] font-mono text-[#8C7F73] ml-2">
                            {tpl.pages.length} Pages · {tpl.features.length} Features
                          </span>
                        </div>

                        {/* Feature Tags */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {tpl.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-2 py-0.5 rounded bg-[#1F1915] text-[#C4B5A5] border border-[#2B241D]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Grid */}
                    <div className="p-4 bg-[#14110E] border-t border-[#26211C] flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          onClick={() => onOpenPreview(tpl)}
                          className="flex-1 py-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#F4EBD9] text-xs font-medium transition-colors flex items-center justify-center gap-1"
                          title="Open Real Multi-Page Browser Preview"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#E07A5F]" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => onOpenDemoPresentation(tpl)}
                          className="flex-1 py-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#D4A373] text-xs font-medium transition-colors flex items-center justify-center gap-1"
                          title="Client-Ready Sales Pitch & Feedback Loop"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Demo</span>
                        </button>
                        {onOpenResponsiveAudit && (
                          <button
                            onClick={() => onOpenResponsiveAudit(tpl)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#68D391] text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1"
                            title="Automated 6-Viewport Responsive Audit"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Audit</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const demoPath = tpl.previewUrl?.startsWith('/demo/') ? tpl.previewUrl : `/demo/${tpl.id}`;
                            window.open(`${window.location.origin}${demoPath}`, '_blank');
                          }}
                          className="p-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#8C7F73] hover:text-[#F4EBD9] text-xs transition-colors"
                          title="Open in Isolated New Browser Tab"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => onUseAsStartingPoint(tpl)}
                        className="w-full py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BrandLogo className="w-4 h-4" tone="dark" />
                        <span>Use as Starting Point</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* List View Mode */}
          {viewMode === 'list' && (
            <div className="bg-[#181512] border border-[#2B241D] rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#14110E] text-[#8C7F73] font-mono text-[11px] uppercase tracking-wider border-b border-[#26211C]">
                  <tr>
                    <th className="py-3 px-5">Template Name</th>
                    <th className="py-3 px-4">Industry</th>
                    <th className="py-3 px-4">Design System</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Quality Score</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#241F1A]">
                  {filteredWebsites.map((tpl) => (
                    <tr key={tpl.id} className="hover:bg-[#1E1915] transition-colors">
                      <td className="py-3.5 px-5 font-medium text-[#F4EBD9]">
                        <div className="flex items-center gap-3">
                          <img
                            src={tpl.thumbnailUrl}
                            alt=""
                            className="w-8 h-8 rounded object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <span className="font-serif font-bold text-sm block">{tpl.name}</span>
                            <span className="text-[10px] text-[#8C7F73]">{tpl.businessName} · v{tpl.version}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#C4B5A5]">{tpl.industry}</td>
                      <td className="py-3.5 px-4 text-[#8C7F73] font-mono text-[11px]">{tpl.designSystem.name}</td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2A1D16] text-[#E07A5F] border border-[#E07A5F]/30 uppercase font-semibold">
                          {tpl.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#68D391]">
                        ★ {tpl.qualityScore}/100
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onOpenPreview(tpl)}
                            className="text-xs text-[#C4B5A5] hover:text-[#F4EBD9] font-medium"
                          >
                            Inspect
                          </button>
                          <button
                            onClick={() => onUseAsStartingPoint(tpl)}
                            className="px-3 py-1 rounded bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-colors"
                          >
                            Use
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* VIEW: REUSABLE COMPONENTS */}
      {subTab === 'components' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-[#F4EBD9]">
              Extracted Modular Components Library ({components.length})
            </h3>
            <p className="text-xs text-[#8C7F73]">
              Independent components extracted from previous successful websites. Ready for 1-click injection into future bespoke generation workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {components.map((comp) => (
              <div
                key={comp.id}
                className="p-5 rounded-xl bg-[#181512] border border-[#2B241D] hover:border-[#3D3328] transition-all space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#221B16] text-[#E07A5F] border border-[#332A22] font-semibold">
                      {comp.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#68D391]">
                      ★ {comp.rating}
                    </span>
                  </div>

                  <h4 className="font-semibold text-sm text-[#F4EBD9] mt-2 font-serif">{comp.name}</h4>
                  <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">{comp.description}</p>

                  <div className="mt-3 p-2.5 rounded bg-[#14110E] border border-[#26201B] font-mono text-[11px] text-[#D4A373] leading-relaxed">
                    {comp.previewSnippet}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#26211C] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-[#8C7F73]">
                    Reused <strong className="text-[#F4EBD9]">{comp.timesReused}</strong> times
                  </span>
                  <button
                    onClick={() => alert(`Component "${comp.name}" queued for next website generation cycle.`)}
                    className="px-3 py-1 rounded bg-[#241E19] hover:bg-[#2F2620] text-[#E07A5F] border border-[#3D3228] text-xs font-medium transition-colors"
                  >
                    Reuse in Project
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: DESIGN SYSTEMS */}
      {subTab === 'design-systems' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-[#F4EBD9]">
              Indexed Design Systems & Aesthetic Archetypes ({designSystems.length})
            </h3>
            <p className="text-xs text-[#8C7F73]">
              Curated color palettes, typographic hierarchies, button borders, and layout geometries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {designSystems.map((ds) => (
              <div
                key={ds.id}
                className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] space-y-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-base text-[#F4EBD9]">{ds.name}</h4>
                    <span className="text-xs font-mono text-[#8C7F73]">{ds.themeStyle}</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2B231D] text-[#E07A5F] border border-[#E07A5F]/30 uppercase font-semibold">
                    {ds.radiusScale}
                  </span>
                </div>

                {/* Color Palette Display */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-[#8C7F73] uppercase block">Color System Tokens:</span>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { label: 'Primary', val: ds.colorPalette.primary },
                      { label: 'Secondary', val: ds.colorPalette.secondary },
                      { label: 'Accent', val: ds.colorPalette.accent },
                      { label: 'Canvas', val: ds.colorPalette.background },
                      { label: 'Text', val: ds.colorPalette.text },
                    ].map((c, i) => (
                      <div key={i} className="text-center space-y-1">
                        <div
                          className="h-10 rounded-lg border border-[#3D3228] shadow-inner"
                          style={{ backgroundColor: c.val }}
                        />
                        <span className="text-[9px] font-mono text-[#8C7F73] block truncate">{c.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Typography details */}
                <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#26211C] space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8C7F73]">Display Headings:</span>
                    <span className="font-serif font-bold text-[#F4EBD9]">{ds.fontPairing.display}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7F73]">Body Prose:</span>
                    <span className="text-[#C4B5A5]">{ds.fontPairing.body}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7F73]">Data & Telemetry:</span>
                    <span className="font-mono text-[#8C7F73]">{ds.fontPairing.mono}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: AI KNOWLEDGE BASE */}
      {subTab === 'knowledge' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-[#F4EBD9]">
              AI Industry Conversion & Design Knowledge Base ({knowledgeItems.length})
            </h3>
            <p className="text-xs text-[#8C7F73]">
              Semantic conversion rules and UX principles harvested from live websites. Automatically injected into future Gemini prompts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {knowledgeItems.map((kn) => (
              <div
                key={kn.id}
                className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#221B16] text-[#E07A5F] border border-[#332A22] font-semibold">
                    {kn.category}
                  </span>
                  <span className="text-xs font-mono text-[#68D391] font-bold">
                    Reusability: {kn.reusabilityScore}%
                  </span>
                </div>

                <div>
                  <h4 className="font-serif font-bold text-sm text-[#F4EBD9]">{kn.title}</h4>
                  <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">{kn.description}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#26211C] space-y-1">
                  <span className="text-[10px] font-mono text-[#E07A5F] uppercase font-bold block">
                    Observed Insight:
                  </span>
                  <p className="text-xs text-[#C4B5A5] leading-relaxed italic">
                    "{kn.insight}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#8C7F73] pt-2 border-t border-[#26211C]">
                  <span>Source: {kn.sourceWebsiteName}</span>
                  <span className="font-mono text-[10px] text-[#68D391]">Active in Generation Prompt</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

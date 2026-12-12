import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Laptop, 
  ExternalLink, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Copy, 
  Check, 
  ShieldCheck, 
  Sparkles, 
  Edit3, 
  X,
  History,
  Lock,
  ChevronDown
} from 'lucide-react';
import { LibraryWebsite } from '../types.ts';
import { LiveWebsiteRenderer } from './LiveWebsiteRenderer.tsx';
import { ResponsiveAuditModal } from './ResponsiveAuditModal.tsx';

interface WebsitePreviewWorkspaceProps {
  website: LibraryWebsite;
  onClose: () => void;
  onEditInStudio?: (website: LibraryWebsite) => void;
  isStandalone?: boolean;
}

export type DeviceViewport = 'desktop' | 'laptop' | 'tablet' | 'mobile' | 'small-mobile';

export const WebsitePreviewWorkspace: React.FC<WebsitePreviewWorkspaceProps> = ({
  website: initialWebsite,
  onClose,
  onEditInStudio,
  isStandalone = false
}) => {
  const [website, setWebsite] = useState<LibraryWebsite>(initialWebsite);
  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(isStandalone);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<string>(initialWebsite.version || '1.0');

  // Multi-page navigation state
  const pages = website.pages && website.pages.length > 0 ? website.pages : ['Home', 'Offerings', 'About', 'Contact'];
  const [activePage, setActivePage] = useState<string>(pages[0]);

  // Dimension mapping
  const viewportDimensions: Record<DeviceViewport, { width: string; height?: string; label: string }> = {
    'desktop': { width: 'w-full max-w-6xl', height: 'min-h-[860px]', label: '1440 × 900 · Desktop' },
    'laptop': { width: 'w-[1024px]', height: 'min-h-[768px]', label: '1024 × 768 · Laptop' },
    'tablet': { width: 'w-[768px]', height: 'min-h-[960px]', label: '768 × 1024 · iPad Tablet' },
    'mobile': { width: 'w-[375px]', height: 'min-h-[780px]', label: '375 × 812 · Mobile (iPhone)' },
    'small-mobile': { width: 'w-[320px]', height: 'min-h-[640px]', label: '320 × 640 · Compact Mobile' },
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 550);
  };

  const previewAddress = website.previewUrl || `https://${website.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.gigscout.dev`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(previewAddress);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleOpenNewTab = () => {
    const url = `${window.location.origin}?preview=${website.id}`;
    window.open(url, '_blank');
  };

  // Switch versions without mutating the baseline
  const handleVersionChange = (ver: string) => {
    setSelectedVersion(ver);
    // Find version record
    const rev = website.revisionHistory?.find(r => r.version === ver);
    if (rev) {
      setWebsite(prev => ({
        ...prev,
        version: ver,
        clientNotes: rev.changes
      }));
    }
  };

  return (
    <div className={`fixed inset-0 z-50 bg-[#0E0C0A] flex flex-col select-none text-[#F4EBD9] ${isFullscreen ? 'p-0' : 'p-2 sm:p-4'}`}>
      {/* Top Browser Preview Toolbar */}
      <div className="h-14 px-4 sm:px-6 bg-[#161310] border-b border-[#26211C] flex items-center justify-between text-xs sticky top-0 z-30 shadow-md">
        {/* Left: Back & Identity */}
        <div className="flex items-center gap-3">
          {!isStandalone && (
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 text-[#C4B5A5] hover:text-[#F4EBD9] font-medium transition-colors cursor-pointer"
              title="Return to Website Library"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          {!isStandalone && <span className="text-[#332A22]">|</span>}

          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-sm text-[#F4EBD9]">
              {website.name}
            </span>

            {/* Version Selector Dropdown */}
            <div className="relative group">
              <select
                value={selectedVersion}
                onChange={(e) => handleVersionChange(e.target.value)}
                className="px-2 py-0.5 rounded bg-[#241E19] border border-[#332A22] text-[#E07A5F] text-[11px] font-mono font-bold focus:outline-none cursor-pointer"
              >
                <option value={website.version}>v{website.version} (Active)</option>
                {website.revisionHistory?.map((rev, i) => (
                  rev.version !== website.version && (
                    <option key={i} value={rev.version}>
                      v{rev.version} ({rev.date})
                    </option>
                  )
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Center: Realistic Browser Address Bar */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1C1814] border border-[#2B231D] text-xs font-mono max-w-md w-full justify-between shadow-inner">
          <div className="flex items-center gap-2 truncate text-[#C4B5A5]">
            <Lock className="w-3.5 h-3.5 text-[#68D391]" />
            <span className="truncate">{previewAddress}</span>
            <span className="text-[10px] text-[#8C7F73]">/{activePage.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleRefresh}
              className="p-1 hover:text-[#F4EBD9] text-[#8C7F73] transition-colors"
              title="Refresh Preview"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-[#E07A5F]' : ''}`} />
            </button>
            <button
              onClick={handleCopyLink}
              className="p-1 hover:text-[#F4EBD9] text-[#8C7F73] transition-colors"
              title="Copy Preview URL"
            >
              {copiedUrl ? <Check className="w-3 h-3 text-[#68D391]" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Right: Viewport Modes & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Viewport Toggles */}
          <div className="flex items-center bg-[#1C1814] p-0.5 rounded-lg border border-[#2B231D]">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'desktop' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Desktop (1440px)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('laptop')}
              className={`p-1.5 rounded transition-colors hidden sm:inline-block ${
                viewport === 'laptop' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Laptop (1024px)"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'tablet' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Tablet (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'mobile' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Mobile (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('small-mobile')}
              className={`p-1.5 rounded transition-colors hidden sm:inline-block ${
                viewport === 'small-mobile' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Compact Mobile (320px)"
            >
              <span className="text-[10px] font-mono font-bold leading-none block px-0.5">320</span>
            </button>
          </div>

          {/* Responsive Quality Audit Trigger */}
          <button
            onClick={() => setShowAuditModal(true)}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F1915] border border-[#332A22] text-xs text-[#68D391] hover:border-[#68D391]/40 transition-all font-mono font-semibold"
            title="Inspect 6 Viewport Checks"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#68D391]" />
            <span>Audit ({website.qualityScore || 98})</span>
          </button>

          {/* Edit in Studio */}
          {onEditInStudio && (
            <button
              onClick={() => onEditInStudio(website)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#D4A373] border border-[#332A22] font-medium text-xs transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Studio</span>
            </button>
          )}

          {/* Open in New Tab */}
          <button
            onClick={handleOpenNewTab}
            className="p-1.5 rounded-lg bg-[#1C1814] border border-[#2B231D] text-[#8C7F73] hover:text-[#F4EBD9] transition-colors"
            title="Open Live Preview in New Tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-[#1C1814] border border-[#2B231D] text-[#8C7F73] hover:text-[#F4EBD9] transition-colors"
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Preview'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Simulated Top Loading Bar */}
      {isRefreshing && (
        <div className="h-0.5 bg-[#E07A5F] w-full animate-pulse transition-all" />
      )}

      {/* Viewport Dimension Sub-bar */}
      <div className="bg-[#12100E] border-b border-[#221B16] px-6 py-1.5 flex items-center justify-between text-[11px] font-mono text-[#8C7F73]">
        <div className="flex items-center gap-2">
          <span>Viewport:</span>
          <span className="text-[#F4EBD9] font-bold">{viewportDimensions[viewport].label}</span>
          <span className="hidden sm:inline">· Fluid responsive flexbox & fluid-clamp enabled</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[#68D391]">● Interactive Live DOM</span>
          <span className="text-[10px] opacity-75">Multi-Page Routing Active</span>
        </div>
      </div>

      {/* MAIN PREVIEW CANVAS WITH DEVICE FRAME */}
      <div className="flex-1 overflow-auto p-2 sm:p-6 flex items-start justify-center bg-[#0A0908]">
        <div 
          className={`transition-all duration-300 relative shadow-2xl rounded-2xl overflow-hidden border border-[#26201A] ${
            viewportDimensions[viewport].width
          } ${viewportDimensions[viewport].height || ''}`}
        >
          {/* Subtle Phone / Tablet Speaker Notch */}
          {(viewport === 'mobile' || viewport === 'small-mobile' || viewport === 'tablet') && (
            <div className="w-full bg-[#1A1613] py-1.5 flex items-center justify-center border-b border-black/20">
              <div className="w-16 h-1.5 rounded-full bg-black/40" />
            </div>
          )}

          {/* ACTUAL LIVE MULTI-PAGE WEBSITE RENDERER */}
          <div className="w-full h-full overflow-y-auto">
            <LiveWebsiteRenderer
              website={website}
              activePage={activePage}
              onNavigatePage={(p) => setActivePage(p)}
              deviceMode={viewport}
            />
          </div>
        </div>
      </div>

      {/* Responsive Quality Audit Modal */}
      {showAuditModal && (
        <ResponsiveAuditModal
          website={website}
          onClose={() => setShowAuditModal(false)}
          onAutoFixApplied={() => {
            setWebsite(prev => ({
              ...prev,
              qualityScore: 100
            }));
          }}
        />
      )}
    </div>
  );
};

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
  ChevronDown,
  Menu
} from 'lucide-react';
import { LibraryWebsite } from '../types.ts';
import { LiveWebsiteRenderer } from './LiveWebsiteRenderer.tsx';
import { ResponsiveAuditModal } from './ResponsiveAuditModal.tsx';
import { useImmersiveOverlay } from '../hooks/useLayoutSidebar.tsx';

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
  const sidebar = useImmersiveOverlay(!isStandalone);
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
  const viewportDimensions: Record<DeviceViewport, { width: string; height?: string; label: string; isFrame?: boolean }> = {
    'desktop': { width: 'w-full max-w-6xl', height: 'min-h-[820px]', label: '1440 × 900 · Desktop' },
    'laptop': { width: 'w-full max-w-[1024px]', height: 'min-h-[768px]', label: '1024 × 768 · Laptop' },
    'tablet': { width: 'w-[768px] max-w-full', height: 'min-h-[820px]', label: '768 × 1024 · iPad Tablet', isFrame: true },
    'mobile': { width: 'w-[375px] max-w-full', height: 'min-h-[720px]', label: '375 × 812 · Mobile (iPhone)', isFrame: true },
    'small-mobile': { width: 'w-[320px] max-w-full', height: 'min-h-[620px]', label: '320 × 640 · Compact Mobile', isFrame: true },
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 550);
  };

  const demoPath = website.previewUrl?.startsWith('/demo/')
    ? website.previewUrl
    : `/demo/${website.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  const previewAddress = `${window.location.origin}${demoPath}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(previewAddress);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleOpenNewTab = () => {
    window.open(previewAddress, '_blank');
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
    <div className="fixed inset-0 z-50 bg-[#0E0C0A] flex flex-col select-none text-[#F4EBD9]">
      {/* Top Browser Preview Toolbar — Single-line, zero-wrap, balanced */}
      <div className="h-14 shrink-0 px-3 sm:px-5 bg-[#161310] border-b border-[#26211C] flex items-center justify-between gap-2.5 sm:gap-3 text-xs sticky top-0 z-30 shadow-md overflow-hidden">
        {/* Left: Hamburger, Back & Identity */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
          {!isStandalone && sidebar && (
            <button
              onClick={sidebar.openDrawer}
              className="p-2 rounded-lg bg-[#221B16] hover:bg-[#2E251E] border border-[#332A22] text-[#F4EBD9] transition-colors cursor-pointer shrink-0"
              title="Open Navigation Menu"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          {!isStandalone && (
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 text-[#C4B5A5] hover:text-[#F4EBD9] font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Return to Website Library"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          {!isStandalone && <span className="text-[#332A22] shrink-0 hidden sm:inline">|</span>}

          <div className="flex items-center gap-2 min-w-0">
            <span
              className="font-serif font-bold text-sm text-[#F4EBD9] truncate max-w-[120px] sm:max-w-[160px] xl:max-w-[220px]"
              title={website.name}
            >
              {website.name}
            </span>

            {/* Version Selector Dropdown */}
            <div className="relative shrink-0">
              <select
                value={selectedVersion}
                onChange={(e) => handleVersionChange(e.target.value)}
                className="px-2 py-1 rounded-md bg-[#241E19] border border-[#332A22] text-[#E07A5F] text-[11px] font-mono font-bold focus:outline-none cursor-pointer whitespace-nowrap"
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
        <div className="hidden lg:flex flex-1 min-w-0 max-w-md items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1814] border border-[#2B231D] text-xs font-mono justify-between shadow-inner">
          <div className="flex items-center gap-2 min-w-0 truncate text-[#C4B5A5]">
            <Lock className="w-3.5 h-3.5 text-[#68D391] shrink-0" />
            <span className="truncate">{previewAddress}</span>
            <span className="text-[10px] text-[#8C7F73] shrink-0">/{activePage.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleRefresh}
              className="p-1 hover:text-[#F4EBD9] text-[#8C7F73] transition-colors cursor-pointer"
              title="Refresh Preview"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-[#E07A5F]' : ''}`} />
            </button>
            <button
              onClick={handleCopyLink}
              className="p-1 hover:text-[#F4EBD9] text-[#8C7F73] transition-colors cursor-pointer"
              title="Copy Preview URL"
            >
              {copiedUrl ? <Check className="w-3 h-3 text-[#68D391]" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Right: Viewport Modes & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Viewport Toggles */}
          <div className="flex items-center bg-[#1C1814] p-0.5 rounded-lg border border-[#2B231D] shrink-0">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewport === 'desktop' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Desktop (1440px)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('laptop')}
              className={`p-1.5 rounded transition-colors hidden sm:inline-flex cursor-pointer ${
                viewport === 'laptop' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Laptop (1024px)"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewport === 'tablet' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Tablet (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewport === 'mobile' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Mobile (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('small-mobile')}
              className={`px-1.5 py-1.5 rounded transition-colors hidden sm:inline-flex items-center cursor-pointer ${
                viewport === 'small-mobile' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Compact Mobile (320px)"
            >
              <span className="text-[10px] font-mono font-bold leading-none">320</span>
            </button>
          </div>

          {/* Responsive Quality Audit Trigger */}
          <button
            onClick={() => setShowAuditModal(true)}
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1F1915] border border-[#332A22] text-xs text-[#68D391] hover:border-[#68D391]/40 transition-all font-mono font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            title="Inspect 6 Viewport Checks"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#68D391] shrink-0" />
            <span>Audit ({website.qualityScore || 98})</span>
          </button>

          {/* Edit in Studio */}
          {onEditInStudio && (
            <button
              onClick={() => onEditInStudio(website)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#D4A373] border border-[#332A22] font-medium text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 shrink-0" />
              <span>Edit Studio</span>
            </button>
          )}

          {/* Open in New Tab */}
          <button
            onClick={handleOpenNewTab}
            className="p-1.5 rounded-lg bg-[#1C1814] border border-[#2B231D] text-[#8C7F73] hover:text-[#F4EBD9] transition-colors shrink-0 cursor-pointer"
            title="Open Live Preview in New Tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-[#1C1814] border border-[#2B231D] text-[#8C7F73] hover:text-[#F4EBD9] transition-colors shrink-0 cursor-pointer"
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Preview'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Simulated Top Loading Bar */}
      {isRefreshing && (
        <div className="h-0.5 bg-[#E07A5F] w-full animate-pulse transition-all shrink-0" />
      )}

      {/* Viewport Dimension Sub-bar */}
      {!isFullscreen && (
        <div className="shrink-0 bg-[#12100E] border-b border-[#221B16] px-4 sm:px-5 py-1.5 flex items-center justify-between gap-3 text-[11px] font-mono text-[#8C7F73] overflow-hidden">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="shrink-0">Viewport:</span>
            <span className="text-[#F4EBD9] font-bold truncate">{viewportDimensions[viewport].label}</span>
            <span className="hidden md:inline truncate">· Container-aware responsive preview</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[10px] text-[#68D391] whitespace-nowrap">● Interactive Live DOM</span>
            <span className="hidden sm:inline text-[10px] opacity-75 whitespace-nowrap">Multi-Page Routing Active</span>
          </div>
        </div>
      )}

      {/* MAIN PREVIEW CANVAS WITH DEVICE FRAME */}
      <div className={`flex-1 overflow-auto flex items-start justify-center bg-[#0A0908] ${isFullscreen && viewport === 'desktop' ? 'p-0' : 'p-3 sm:p-6'}`}>
        <div
          className={`transition-all duration-300 relative shadow-2xl overflow-hidden flex flex-col ${
            viewportDimensions[viewport].isFrame
              ? 'rounded-[28px] border-[6px] border-[#26211C] bg-[#161310]'
              : isFullscreen && viewport === 'desktop'
              ? 'w-full rounded-none border-0'
              : 'rounded-2xl border border-[#26201A]'
          } ${isFullscreen && viewport === 'desktop' ? 'w-full min-h-full' : viewportDimensions[viewport].width} ${
            viewportDimensions[viewport].isFrame ? 'max-h-[calc(100vh-140px)]' : viewportDimensions[viewport].height || ''
          }`}
        >
          {/* Subtle Phone / Tablet Speaker Notch */}
          {viewportDimensions[viewport].isFrame && (
            <div className="w-full shrink-0 bg-[#1A1613] py-2 flex items-center justify-center border-b border-black/30">
              <div className="w-16 h-1.5 rounded-full bg-white/15" />
            </div>
          )}

          {/* ACTUAL LIVE MULTI-PAGE WEBSITE RENDERER */}
          <div className="w-full flex-1 overflow-y-auto overflow-x-hidden">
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

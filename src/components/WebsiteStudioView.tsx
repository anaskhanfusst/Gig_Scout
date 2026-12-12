import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Smartphone, 
  Tablet, 
  Monitor, 
  ExternalLink, 
  Sparkles, 
  Edit3, 
  Check, 
  UploadCloud, 
  Phone, 
  MapPin, 
  Clock, 
  Star,
  RefreshCw,
  Code2,
  X
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { Business, WebsiteData } from '../types.ts';
import { LiveWebsiteRenderer } from './LiveWebsiteRenderer.tsx';

interface WebsiteStudioViewProps {
  businesses: Business[];
  selectedBusiness: Business;
  onSelectBusiness: (business: Business) => void;
  onBackToApp: () => void;
  onUpdateWebsite: (businessId: string, data: Partial<WebsiteData>) => void;
  onDeploy: (businessId: string) => void;
  onRegenerateWithAI: (businessId: string, prompt: string) => Promise<void>;
}

export const WebsiteStudioView: React.FC<WebsiteStudioViewProps> = ({
  businesses,
  selectedBusiness,
  onSelectBusiness,
  onBackToApp,
  onUpdateWebsite,
  onDeploy,
  onRegenerateWithAI
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiWorking, setIsAiWorking] = useState(false);

  // Fallback website data
  const website = selectedBusiness.website || {
    id: 'web-default',
    title: `${selectedBusiness.name}`,
    tagline: 'Where quality meets craftsmanship.',
    theme: 'zen-editorial',
    slug: selectedBusiness.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    deployedUrl: `https://${selectedBusiness.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.vercel.app`,
    pages: ['Home', 'Menu', 'About', 'Contact'],
    primaryColor: '#2F4A24',
    secondaryColor: '#F4F1EA',
    accentColor: '#D4A373',
    sections: [
      {
        id: 'hero',
        type: 'hero',
        title: 'Where craftsmanship meets passion.',
        subtitle: 'Authentic local hospitality.',
        content: selectedBusiness.research.description || 'Tailored with uncompromised attention to detail.',
        ctaText: 'See the menu',
        ctaLink: '#menu'
      }
    ],
    qualityScore: 98,
    updatedAt: new Date().toISOString()
  };

  const handleAiTweak = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setIsAiWorking(true);
    await onRegenerateWithAI(selectedBusiness.id, aiPrompt);
    setIsAiWorking(false);
    setAiPrompt('');
  };

  return (
    <div className="min-h-screen bg-[#0E0C0A] flex flex-col text-[#12100E]">
      {/* Studio Top Navigation Bar */}
      <div className="h-14 px-6 bg-[#161310] border-b border-[#26211C] flex items-center justify-between text-xs sticky top-0 z-30 select-none">
        {/* Left: Back & Site Switcher */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToApp}
            className="flex items-center gap-1.5 text-[#C4B5A5] hover:text-[#F4EBD9] font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Gig Scout</span>
          </button>

          <span className="text-[#3D3328]">|</span>

          {/* Business Switcher */}
          <select
            value={selectedBusiness.id}
            onChange={(e) => {
              const b = businesses.find((x) => x.id === e.target.value);
              if (b) onSelectBusiness(b);
            }}
            className="px-2.5 py-1 rounded bg-[#221B16] border border-[#332A22] text-[#F4EBD9] font-medium text-xs focus:outline-none focus:border-[#E07A5F]"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#181512] text-[#F4EBD9]">
                {b.name} ({b.city})
              </option>
            ))}
          </select>
        </div>

        {/* Center: URL Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F1A15] border border-[#2E251E] text-xs font-mono text-[#8C7F73]">
          <span className="w-2 h-2 rounded-full bg-[#68D391]" />
          <span className="text-[#C4B5A5]">{website.deployedUrl || `${website.slug}.vercel.app`}</span>
          <span className="text-[10px] text-[#8C7F73]">· live edge preview</span>
        </div>

        {/* Right: Viewport Switcher & Actions */}
        <div className="flex items-center gap-3">
          {/* Viewport Toggles */}
          <div className="flex items-center bg-[#1A1612] p-0.5 rounded-lg border border-[#2B241D]">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'desktop' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Desktop View (1440px)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'tablet' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Tablet View (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'mobile' ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
              title="Mobile View (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AI / Visual Editor Toggle */}
          <button
            onClick={() => setIsEditorOpen(!isEditorOpen)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all border ${
              isEditorOpen
                ? 'bg-[#E07A5F] text-[#12100E] border-[#E07A5F] font-semibold'
                : 'bg-[#221B16] text-[#C4B5A5] hover:text-[#F4EBD9] border-[#332A22]'
            }`}
          >
            <BrandLogo className="w-4 h-4" tone={isEditorOpen ? 'dark' : 'brand'} />
            <span>AI Editor</span>
          </button>

          {/* Deploy Button */}
          <button
            onClick={() => onDeploy(selectedBusiness.id)}
            className="px-3.5 py-1.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Deploy</span>
          </button>
        </div>
      </div>

      {/* Main Preview Container with Viewport Framing */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center relative bg-[#0C0A08]">
        <div
          className={`bg-[#F9F7F2] text-[#222] rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden border border-[#2B231D] ${
            viewport === 'desktop'
              ? 'w-full max-w-6xl min-h-[860px]'
              : viewport === 'tablet'
              ? 'w-[768px] min-h-[800px]'
              : 'w-[375px] min-h-[700px]'
          }`}
        >
          {/* Subtle Speaker Notch on Mobile/Tablet */}
          {(viewport === 'mobile' || viewport === 'tablet') && (
            <div className="w-full bg-[#1A1613] py-1.5 flex items-center justify-center border-b border-black/20">
              <div className="w-16 h-1.5 rounded-full bg-black/40" />
            </div>
          )}

          {/* REAL MULTI-PAGE LIVE WEBSITE RENDERER */}
          <LiveWebsiteRenderer
            website={{
              ...website,
              businessName: selectedBusiness.name,
              industry: selectedBusiness.category,
              primaryColor: website.primaryColor,
              secondaryColor: website.secondaryColor,
              accentColor: website.accentColor,
            }}
            deviceMode={viewport}
          />
        </div>

        {/* AI & Visual Prompt Editor Drawer */}
        {isEditorOpen && (
          <div className="absolute top-8 right-8 w-80 bg-[#161310] border border-[#2B241D] rounded-xl shadow-2xl p-5 text-[#F4EBD9] space-y-4 z-40">
            <div className="flex items-center justify-between pb-3 border-b border-[#26211C]">
              <div className="flex items-center gap-2">
                <BrandLogo className="w-4 h-4" />
                <h4 className="text-xs font-semibold">AI Natural Language Editor</h4>
              </div>
              <button onClick={() => setIsEditorOpen(false)} className="text-[#8C7F73] hover:text-[#F4EBD9]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAiTweak} className="space-y-3">
              <label className="text-[11px] text-[#8C7F73] block">
                Tell Gig Scout how to modify this website:
              </label>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={3}
                placeholder="e.g. Make the hero headline bolder, add a 15% grand opening banner, and change primary color to rich terracotta..."
                className="w-full p-2.5 rounded-lg bg-[#1F1A15] border border-[#2B241D] text-xs text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F]"
              />
              <button
                type="submit"
                disabled={isAiWorking}
                className="w-full py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {isAiWorking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <BrandLogo className="w-4 h-4" tone="dark" />}
                <span>{isAiWorking ? 'Synthesizing changes...' : 'Apply with Gemini'}</span>
              </button>
            </form>

            <div className="pt-2 border-t border-[#26211C] space-y-2">
              <span className="text-[10px] font-mono uppercase text-[#8C7F73]">Quick Tweaks:</span>
              <div className="flex flex-col gap-1.5 text-xs text-[#C4B5A5]">
                <button
                  onClick={() => onRegenerateWithAI(selectedBusiness.id, 'Make the site more minimal and modern')}
                  className="text-left px-2 py-1 rounded bg-[#1F1915] hover:bg-[#29221C] transition-colors"
                >
                  ⚡ Make more minimal & modern
                </button>
                <button
                  onClick={() => onRegenerateWithAI(selectedBusiness.id, 'Emphasize booking and WhatsApp ordering')}
                  className="text-left px-2 py-1 rounded bg-[#1F1915] hover:bg-[#29221C] transition-colors"
                >
                  ⚡ Emphasize WhatsApp ordering
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

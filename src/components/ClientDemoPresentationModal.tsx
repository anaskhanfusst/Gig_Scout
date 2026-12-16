import React, { useState } from 'react';
import { 
  X, 
  Share2, 
  MessageSquare, 
  Send, 
  Check, 
  ExternalLink, 
  Smartphone, 
  Monitor, 
  History,
  CheckCircle2,
  RefreshCw,
  Menu
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { LibraryWebsite } from '../types.ts';
import { LiveWebsiteRenderer } from './LiveWebsiteRenderer.tsx';
import { useImmersiveOverlay } from '../hooks/useLayoutSidebar.tsx';

interface ClientDemoPresentationModalProps {
  website: LibraryWebsite;
  onClose: () => void;
  onSubmitFeedback: (websiteId: string, feedback: string) => Promise<void>;
  onDeployLive: (websiteId: string) => void;
}

export const ClientDemoPresentationModal: React.FC<ClientDemoPresentationModalProps> = ({
  website,
  onClose,
  onSubmitFeedback,
  onDeployLive
}) => {
  const sidebar = useImmersiveOverlay();
  const [activeTab, setActiveTab] = useState<'preview' | 'feedback' | 'pitch'>('preview');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackInput.trim()) return;
    setIsSubmitting(true);
    await onSubmitFeedback(website.id, feedbackInput);
    setIsSubmitting(false);
    setFeedbackSuccess(true);
    setFeedbackInput('');
    setTimeout(() => setFeedbackSuccess(false), 4000);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-[#14110E] border border-[#2B241D] rounded-2xl max-w-6xl w-full h-[95vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Presentation Top Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#181512] border-b border-[#26211C] flex items-center justify-between gap-3 text-xs shrink-0 overflow-hidden">
          <div className="flex items-center gap-2.5 min-w-0 shrink">
            {sidebar && (
              <button
                onClick={sidebar.openDrawer}
                className="p-1.5 rounded-lg bg-[#221B16] hover:bg-[#2E251E] border border-[#332A22] text-[#F4EBD9] transition-colors cursor-pointer shrink-0"
                title="Open Navigation Menu"
                aria-label="Open navigation menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <span className="font-serif font-bold text-sm text-[#F4EBD9] truncate max-w-[140px] sm:max-w-[200px]" title={website.name}>
              {website.name}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2B231D] text-[#E07A5F] border border-[#E07A5F]/30 uppercase font-semibold whitespace-nowrap shrink-0">
              v{website.version} Demo
            </span>
            <span className="hidden xl:inline-block text-[#8C7F73] shrink-0">·</span>
            <span className="hidden xl:inline-block text-[#8C7F73] text-[11px] truncate">
              Concept Preview for {website.businessName}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* View switcher tabs */}
            <div className="flex items-center bg-[#14110E] p-0.5 rounded-lg border border-[#2B241D] shrink-0">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-2.5 sm:px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'preview' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                }`}
              >
                Live Preview
              </button>
              <button
                onClick={() => setActiveTab('pitch')}
                className={`px-2.5 sm:px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'pitch' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                }`}
              >
                Why It Converts
              </button>
              <button
                onClick={() => setActiveTab('feedback')}
                className={`px-2.5 sm:px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  activeTab === 'feedback' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'text-[#8C7F73] hover:text-[#F4EBD9]'
                }`}
              >
                <MessageSquare className="w-3 h-3 shrink-0" />
                <span>Feedback</span>
                {website.clientFeedback && website.clientFeedback.length > 0 && (
                  <span className="text-[10px] font-mono ml-0.5 font-bold">({website.clientFeedback.length})</span>
                )}
              </button>
            </div>

            {/* Device Toggles */}
            <div className="hidden sm:flex items-center bg-[#14110E] p-0.5 rounded-lg border border-[#2B241D]">
              <button
                onClick={() => setDeviceMode('desktop')}
                className={`p-1.5 rounded transition-colors ${deviceMode === 'desktop' ? 'bg-[#29221C] text-[#E07A5F]' : 'text-[#8C7F73]'}`}
                title="Desktop (1440px)"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDeviceMode('mobile')}
                className={`p-1.5 rounded transition-colors ${deviceMode === 'mobile' ? 'bg-[#29221C] text-[#E07A5F]' : 'text-[#8C7F73]'}`}
                title="Mobile (375px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Client Proposal Concept Watermark Notice */}
        <div className="bg-[#211A14] border-b border-[#3D2C20] px-6 py-2 flex items-center justify-between text-xs text-[#D4A373]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E07A5F] animate-pulse" />
            <span>
              <strong>Concept Demo:</strong> This preview is tailored for <span className="text-[#F4EBD9]">{website.businessName}</span>. Ready for 1-click domain deployment.
            </span>
          </div>
          <button
            onClick={() => onDeployLive(website.id)}
            className="text-xs text-[#E07A5F] hover:underline font-bold flex items-center gap-1"
          >
            <span>Approve & Publish to Edge</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* View Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 bg-[#0E0C0A] flex items-start justify-center">
          {activeTab === 'preview' && (
            <div
              className={`bg-[#F9F7F2] text-[#222] shadow-2xl transition-all duration-300 overflow-hidden flex flex-col ${
                deviceMode === 'desktop'
                  ? 'w-full max-w-5xl min-h-[750px] rounded-2xl border border-[#2B231D]'
                  : 'w-[375px] max-w-full max-h-[calc(95vh-150px)] rounded-[28px] border-[6px] border-[#26211C]'
              }`}
            >
              {/* Subtle Speaker Notch on Mobile */}
              {deviceMode === 'mobile' && (
                <div className="w-full shrink-0 bg-[#1A1613] py-2 flex items-center justify-center border-b border-black/30">
                  <div className="w-16 h-1.5 rounded-full bg-white/15" />
                </div>
              )}

              <div className="w-full flex-1 overflow-y-auto overflow-x-hidden">
                <LiveWebsiteRenderer
                  website={website}
                  deviceMode={deviceMode}
                />
              </div>
            </div>
          )}

          {activeTab === 'pitch' && (
            <div className="max-w-2xl w-full bg-[#181512] border border-[#2B241D] rounded-2xl p-8 space-y-6 text-xs text-[#C4B5A5]">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#E07A5F] uppercase font-bold">Executive Summary</span>
                <h3 className="text-xl font-bold font-serif text-[#F4EBD9]">
                  Why this design wins customers for {website.businessName}
                </h3>
              </div>

              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-xl bg-[#14110E] border border-[#26211C] space-y-1.5">
                  <h4 className="font-semibold text-sm text-[#F4EBD9]">1. 0% Third-Party Platform Commissions</h4>
                  <p className="text-xs text-[#8C7F73] leading-relaxed">
                    By providing an independent booking and order portal on their own domain, the business avoids losing 15%–25% commission fees on every customer booking to marketplaces like Fresha, Foodpanda, or Treatwell.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#14110E] border border-[#26211C] space-y-1.5">
                  <h4 className="font-semibold text-sm text-[#F4EBD9]">2. Instant WhatsApp 1-Click Ordering</h4>
                  <p className="text-xs text-[#8C7F73] leading-relaxed">
                    Over 70% of local customers prefer confirming reservations or custom orders via WhatsApp. This layout integrates click-to-chat with pre-filled menu and inquiry prompts.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#14110E] border border-[#26211C] space-y-1.5">
                  <h4 className="font-semibold text-sm text-[#F4EBD9]">3. Edge CDN Speed & SEO Dominance</h4>
                  <p className="text-xs text-[#8C7F73] leading-relaxed">
                    Hosted on Vercel/Cloudflare global edge networks. Pages render in under 400ms, maximizing Google Maps local ranking and mobile customer retention.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#26211C] flex justify-end">
                <button
                  onClick={() => onDeployLive(website.id)}
                  className="px-6 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm"
                >
                  Deploy to Custom Domain
                </button>
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="max-w-2xl w-full bg-[#181512] border border-[#2B241D] rounded-2xl p-8 space-y-6 text-xs text-[#C4B5A5]">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#E07A5F] uppercase font-bold">Continuous Evolution</span>
                <h3 className="text-xl font-bold font-serif text-[#F4EBD9]">
                  Client Feedback & AI Revision Loop
                </h3>
                <p className="text-xs text-[#8C7F73]">
                  Record client feedback. The AI analyzes requested changes, increments the project version, and updates design tokens without overwriting the master baseline.
                </p>
              </div>

              {/* Feedback Form */}
              <form onSubmit={handleSendFeedback} className="space-y-3">
                <label className="text-xs font-semibold text-[#F4EBD9] block">
                  Enter Client Feedback / Requested Revisions:
                </label>
                <textarea
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  rows={4}
                  placeholder='e.g. "We love the layout, but can you change the main accent to forest green and add a 15% discount banner for our grand opening?"'
                  className="w-full p-3.5 rounded-xl bg-[#14110E] border border-[#2B241D] text-xs text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F] leading-relaxed"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !feedbackInput.trim()}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                    feedbackInput.trim() && !isSubmitting
                      ? 'bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] shadow-sm cursor-pointer'
                      : 'bg-[#29221C] text-[#8C7F73] cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <BrandLogo className="w-4 h-4" tone={feedbackInput.trim() ? 'dark' : 'brand'} />}
                  <span>{isSubmitting ? 'Synthesizing Revisions...' : 'Apply AI Revisions (Create v' + (parseFloat(website.version) + 0.1).toFixed(1) + ')'}</span>
                </button>
              </form>

              {feedbackSuccess && (
                <div className="p-3 rounded-lg bg-[#183626] border border-[#22543D] text-[#68D391] text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Revision loop completed! Website updated to v{website.version}.</span>
                </div>
              )}

              {/* History of Revisions */}
              <div className="space-y-3 pt-4 border-t border-[#26211C]">
                <h4 className="font-semibold text-xs text-[#F4EBD9] flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-[#E07A5F]" />
                  <span>Version & Feedback History</span>
                </h4>

                <div className="space-y-2">
                  {website.clientFeedback && website.clientFeedback.length > 0 ? (
                    website.clientFeedback.map((fb) => (
                      <div key={fb.id} className="p-3 rounded-lg bg-[#14110E] border border-[#26211C] space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#8C7F73]">
                          <span>Client Feedback ({fb.date})</span>
                          <span className="text-[#68D391] font-bold">APPLIED in v{fb.appliedInVersion || '1.1'}</span>
                        </div>
                        <p className="text-xs text-[#F4EBD9]">"{fb.feedback}"</p>
                        <p className="text-[11px] text-[#C4B5A5] pt-1">
                          <span className="text-[#E07A5F] font-semibold">AI Resolution: </span>
                          {fb.proposedFix}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[#8C7F73] italic">No revisions recorded yet. Project is at v1.0 baseline.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  ExternalLink, 
  Sparkles, 
  Globe, 
  Phone, 
  Mail, 
  MapPin, 
  Star, 
  Edit3, 
  Check, 
  DollarSign, 
  Send,
  FileText
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { Business, BusinessStatus, PlatformSettings } from '../types.ts';

interface BusinessDrawerProps {
  business: Business;
  settings: PlatformSettings;
  onClose: () => void;
  onViewSite: (business: Business) => void;
  onUpdateStatus: (businessId: string, status: BusinessStatus) => void;
  onUpdateNotes: (businessId: string, notes: string) => void;
  onOpenPitchModal: (business: Business) => void;
  onConvertToClient: (business: Business) => void;
  onAskAI: (prompt: string) => void;
}

export const BusinessDrawer: React.FC<BusinessDrawerProps> = ({
  business,
  settings,
  onClose,
  onViewSite,
  onUpdateStatus,
  onUpdateNotes,
  onOpenPitchModal,
  onConvertToClient,
  onAskAI
}) => {
  const [notes, setNotes] = useState(business.notes || '');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const statuses: BusinessStatus[] = [
    'FOUND',
    'GATHERED',
    'BUILT',
    'DEPLOYED',
    'OUTREACH_SENT',
    'RESPONDED',
    'CONVERTED',
    'CLOSED'
  ];

  const handleSaveNotes = () => {
    onUpdateNotes(business.id, notes);
    setIsEditingNotes(false);
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[460px] bg-[#161310] border-l border-[#2B241D] shadow-2xl z-40 flex flex-col justify-between overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#26211C]">
          <div>
            <h3 className="text-lg font-bold text-[#F4EBD9] leading-tight font-serif">{business.name}</h3>
            <p className="text-xs text-[#8C7F73] mt-0.5">{business.category} · {business.location}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9] hover:bg-[#241F1A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Dropdown */}
        <div>
          <label className="block text-[11px] font-mono text-[#8C7F73] uppercase mb-1.5">
            Status
          </label>
          <select
            value={business.status}
            onChange={(e) => onUpdateStatus(business.id, e.target.value as BusinessStatus)}
            className="w-full px-3 py-2 rounded-lg bg-[#1F1915] border border-[#2B241D] text-xs font-semibold text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
          >
            {statuses.map((st) => (
              <option key={st} value={st} className="bg-[#181512] text-[#F4EBD9]">
                {st.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        {/* Opportunity Score Card */}
        <div className="p-4 rounded-xl bg-[#1A1612] border border-[#2B241D] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F4EBD9]">Opportunity Score</span>
            <span className="text-base font-bold font-mono text-[#E07A5F]">{business.opportunityScore}/100</span>
          </div>
          <p className="text-xs text-[#8C7F73] leading-relaxed">
            {business.scoreBreakdown.rationale}
          </p>
          {business.scoreBreakdown.recommendedImprovements && (
            <div className="pt-2 border-t border-[#26211C] space-y-1">
              {business.scoreBreakdown.recommendedImprovements.map((imp, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#C4B5A5]">
                  <span className="text-[#E07A5F]">·</span>
                  <span>{imp}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Site Preview Box */}
        <div className="rounded-xl overflow-hidden border border-[#2B241D] bg-[#12100E] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#E07A5F]" />
              <span className="text-xs font-semibold text-[#F4EBD9]">Generated Website</span>
            </div>
            {business.website?.deployedUrl && (
              <span className="text-[10px] font-mono text-[#68D391]">Edge Live</span>
            )}
          </div>

          <div 
            onClick={() => onViewSite(business)}
            className="h-36 rounded-lg bg-gradient-to-br from-[#241F1A] to-[#161310] border border-[#2B241D] p-4 flex flex-col justify-between cursor-pointer hover:border-[#E07A5F] transition-all group relative overflow-hidden"
          >
            <div className="relative z-10">
              <span className="text-[10px] font-mono text-[#E07A5F] uppercase">Preview</span>
              <h4 className="font-serif text-base text-[#F4EBD9] group-hover:text-[#E07A5F] transition-colors mt-0.5">
                {business.website?.title || business.name}
              </h4>
              <p className="text-xs text-[#8C7F73] line-clamp-2 mt-1">
                {business.website?.tagline || business.research.description}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-[#C4B5A5] pt-2 relative z-10">
              <span className="font-mono text-[11px] truncate max-w-[200px]">
                {business.website?.deployedUrl || `/demo/${business.website?.slug || business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              </span>
              <span className="flex items-center gap-1 text-[#E07A5F] font-semibold text-xs">
                Inspect <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-mono text-[#8C7F73] uppercase">
              Notes
            </label>
            {!isEditingNotes ? (
              <button 
                onClick={() => setIsEditingNotes(true)}
                className="text-xs text-[#E07A5F] hover:underline flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            ) : (
              <button 
                onClick={handleSaveNotes}
                className="text-xs text-[#68D391] hover:underline flex items-center gap-1 font-bold"
              >
                <Check className="w-3 h-3" />
                <span>Save</span>
              </button>
            )}
          </div>
          {isEditingNotes ? (
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-lg bg-[#181512] border border-[#2B241D] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
            />
          ) : (
            <div className="p-3 rounded-lg bg-[#1A1612] border border-[#2B241D] text-xs text-[#C4B5A5] leading-relaxed min-h-[60px]">
              {business.notes || 'No notes added yet.'}
            </div>
          )}
        </div>

        {/* Contact details */}
        <div className="space-y-2 text-xs text-[#C4B5A5] pt-2 border-t border-[#26211C]">
          <div className="flex items-center gap-2">
            <Star className="w-3.5 h-3.5 text-[#E07A5F] fill-current" />
            <span>{business.rating} stars from {business.reviewCount} reviews</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#8C7F73]" />
            <span>{business.phone}</span>
          </div>
          {business.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#8C7F73]" />
              <span className="truncate">{business.email}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#8C7F73] shrink-0 mt-0.5" />
            <span>{business.address}</span>
          </div>
        </div>

        {/* AI Action Button */}
        <button
          onClick={() => onAskAI(`What is the best pitch angle for ${business.name} based on its reviews and business model?`)}
          className="w-full py-2.5 rounded-lg bg-[#241E19] hover:bg-[#2F2620] border border-[#3D3228] text-xs text-[#F4EBD9] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <BrandLogo className="w-4 h-4" />
          <span>Ask Gig Scout about them</span>
        </button>
      </div>

      {/* Bottom Fixed Action Bar */}
      <div className="p-6 border-t border-[#26211C] bg-[#14110E] flex flex-col gap-2">
        {business.status !== 'CONVERTED' ? (
          <>
            <button
              onClick={() => onOpenPitchModal(business)}
              className="w-full py-2.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Draft / Send Pitch</span>
            </button>
            <button
              onClick={() => onConvertToClient(business)}
              className="w-full py-2 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[#68D391] font-medium text-xs transition-colors flex items-center justify-center gap-2"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Convert to Client & Invoice</span>
            </button>
          </>
        ) : (
          <div className="text-center p-2 rounded bg-[#183626] border border-[#22543D] text-[#68D391] text-xs font-semibold">
            ✓ Active Converted Client
          </div>
        )}
      </div>
    </div>
  );
};

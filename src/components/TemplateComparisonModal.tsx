import React from 'react';
import { X, Check, ArrowRight, Star, Smartphone, Zap, ShieldCheck, Menu } from 'lucide-react';
import { LibraryWebsite } from '../types.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { useImmersiveOverlay } from '../hooks/useLayoutSidebar.tsx';

interface TemplateComparisonModalProps {
  templates: LibraryWebsite[];
  onClose: () => void;
  onSelectStartingPoint: (template: LibraryWebsite) => void;
}

export const TemplateComparisonModal: React.FC<TemplateComparisonModalProps> = ({
  templates,
  onClose,
  onSelectStartingPoint,
}) => {
  const sidebar = useImmersiveOverlay(templates.length > 0);
  if (templates.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#181512] border border-[#2B241D] rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#14110E] border-b border-[#26211C] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {sidebar && (
              <button
                onClick={sidebar.openDrawer}
                className="p-1.5 rounded-lg bg-[#221B16] hover:bg-[#2E251E] border border-[#332A22] text-[#F4EBD9] transition-colors cursor-pointer"
                title="Open Navigation Menu"
                aria-label="Open navigation menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <BrandLogo className="w-5 h-5" />
            <h3 className="text-base font-bold text-[#F4EBD9] font-serif">
              Template & Design Architecture Comparison ({templates.length} Selected)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9] hover:bg-[#221B16] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className={`grid grid-cols-1 md:grid-cols-${templates.length} gap-6`}>
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-[#14110E] border border-[#2B241D] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail Banner */}
                  <div className="h-44 relative overflow-hidden bg-[#241F1A]">
                    <img
                      src={tpl.thumbnailUrl}
                      alt={tpl.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-[#E07A5F] border border-[#E07A5F]/40 font-bold uppercase">
                        {tpl.status}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#68D391] bg-black/60 px-2 py-0.5 rounded">
                        Score: {tpl.qualityScore}/100
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-4 text-xs">
                    <div>
                      <h4 className="font-serif font-bold text-base text-[#F4EBD9]">{tpl.name}</h4>
                      <p className="text-[#8C7F73] text-[11px] mt-0.5">{tpl.industry} · {tpl.subcategory}</p>
                    </div>

                    {/* Color Swatches */}
                    <div>
                      <span className="text-[10px] font-mono text-[#8C7F73] uppercase block mb-1.5">Color Palette:</span>
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-6 h-6 rounded-md border border-[#3D3228]"
                          style={{ backgroundColor: tpl.designSystem.colorPalette.primary }}
                          title={`Primary: ${tpl.designSystem.colorPalette.primary}`}
                        />
                        <div
                          className="w-6 h-6 rounded-md border border-[#3D3228]"
                          style={{ backgroundColor: tpl.designSystem.colorPalette.accent }}
                          title={`Accent: ${tpl.designSystem.colorPalette.accent}`}
                        />
                        <div
                          className="w-6 h-6 rounded-md border border-[#3D3228]"
                          style={{ backgroundColor: tpl.designSystem.colorPalette.secondary }}
                          title={`Secondary: ${tpl.designSystem.colorPalette.secondary}`}
                        />
                        <span className="font-mono text-[10px] text-[#8C7F73] ml-2">
                          {tpl.designSystem.themeStyle}
                        </span>
                      </div>
                    </div>

                    {/* Typography Pairing */}
                    <div className="p-2.5 rounded-lg bg-[#181512] border border-[#26211C] space-y-1">
                      <span className="text-[10px] font-mono text-[#8C7F73] uppercase">Typography Pairing:</span>
                      <div className="text-[11px] text-[#C4B5A5]">
                        <span className="font-serif font-bold text-[#F4EBD9]">{tpl.designSystem.fontPairing.display}</span> (Display) +{' '}
                        <span>{tpl.designSystem.fontPairing.body}</span> (Body)
                      </div>
                    </div>

                    {/* Quality Breakdown */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#8C7F73]">Mobile Responsiveness:</span>
                        <span className="font-mono font-bold text-[#68D391]">{tpl.qualityProfile.mobileResponsiveness}%</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#8C7F73]">Page Performance:</span>
                        <span className="font-mono font-bold text-[#F4EBD9]">{tpl.qualityProfile.performance}%</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#8C7F73]">Accessibility & Contrast:</span>
                        <span className="font-mono font-bold text-[#D4A373]">{tpl.qualityProfile.accessibility}%</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#8C7F73]">Reusability Factor:</span>
                        <span className="font-mono font-bold text-[#E07A5F]">{tpl.qualityProfile.reusabilityScore}%</span>
                      </div>
                    </div>

                    {/* Features Checklist */}
                    <div className="space-y-1 pt-2 border-t border-[#26211C]">
                      <span className="text-[10px] font-mono text-[#8C7F73] uppercase block mb-1">Key Features:</span>
                      {tpl.features.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#C4B5A5]">
                          <Check className="w-3 h-3 text-[#68D391] shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="p-4 bg-[#181512] border-t border-[#26211C]">
                  <button
                    onClick={() => onSelectStartingPoint(tpl)}
                    className="w-full py-2.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Use as Starting Point</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#14110E] border-t border-[#26211C] flex items-center justify-between text-xs text-[#8C7F73]">
          <span>
            Independent project creation: Selecting a template clones its structural blueprint into a fresh project without mutating the reference.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#221B16] text-[#C4B5A5] hover:text-[#F4EBD9] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

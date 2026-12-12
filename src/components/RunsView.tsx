import React from 'react';
import { 
  Play, 
  Terminal, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Square, 
  ArrowRight,
  Sparkles,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { AutomationRun } from '../types.ts';

interface RunsViewProps {
  runs: AutomationRun[];
  activeRun?: AutomationRun;
  onStartNewRun: (type: any) => void;
  onStopRun: (runId: string) => void;
  onViewPitchModal?: () => void;
  onViewSite?: (slug: string) => void;
}

export const RunsView: React.FC<RunsViewProps> = ({
  runs,
  activeRun,
  onStartNewRun,
  onStopRun,
  onViewPitchModal,
  onViewSite
}) => {
  const currentRun = activeRun || runs[0];

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Runs</h2>
        <p className="text-xs text-[#9E9084] mt-1 max-w-2xl leading-relaxed">
          Put Gig Scout to work. Every run is an autonomous worker — pick any of them right now to build sites, audit layouts, or dispatch personalized pitches.
        </p>
      </div>

      {/* Available Run Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Run 1: Run the pipeline x2 */}
        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 flex flex-col justify-between hover:border-[#E07A5F]/40 transition-all">
          <div>
            <div className="flex items-center justify-between text-xs text-[#E07A5F] font-mono">
              <span className="font-bold">Autonomous</span>
              <span>×2</span>
            </div>
            <h3 className="font-semibold text-sm text-[#F4EBD9] mt-2">Run the pipeline</h3>
            <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">
              Discovers 2 verified leads, reads reviews, builds bespoke websites, audits mobile layout, and drafts pitches.
            </p>
          </div>
          <button
            onClick={() => onStartNewRun('PIPELINE_X2')}
            className="mt-4 w-full py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Start</span>
          </button>
        </div>

        {/* Run 2: Find leads */}
        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 flex flex-col justify-between hover:border-[#E07A5F]/40 transition-all">
          <div>
            <div className="flex items-center justify-between text-xs text-[#C4A482] font-mono">
              <span className="font-bold">Discovery</span>
              <span>Regional</span>
            </div>
            <h3 className="font-semibold text-sm text-[#F4EBD9] mt-2">Find leads</h3>
            <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">
              Scans Google Places for businesses rated 4+ with no active website in selected territory.
            </p>
          </div>
          <button
            onClick={() => onStartNewRun('DISCOVER_LEADS')}
            className="mt-4 w-full py-2 rounded-lg bg-[#29221C] hover:bg-[#3D3228] text-[#F4EBD9] font-medium text-xs flex items-center justify-center gap-1.5 transition-all border border-[#3D3228]"
          >
            <Play className="w-3 h-3" />
            <span>Start</span>
          </button>
        </div>

        {/* Run 3: Follow-ups */}
        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 flex flex-col justify-between hover:border-[#E07A5F]/40 transition-all">
          <div>
            <div className="flex items-center justify-between text-xs text-[#68D391] font-mono">
              <span className="font-bold">Outreach</span>
              <span>5-Touch</span>
            </div>
            <h3 className="font-semibold text-sm text-[#F4EBD9] mt-2">Follow-ups</h3>
            <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">
              Reviews non-respondents from past 3–7 days and compiles personalized follow-up notes for approval.
            </p>
          </div>
          <button
            onClick={() => onStartNewRun('FOLLOWUPS')}
            className="mt-4 w-full py-2 rounded-lg bg-[#29221C] hover:bg-[#3D3228] text-[#F4EBD9] font-medium text-xs flex items-center justify-center gap-1.5 transition-all border border-[#3D3228]"
          >
            <Play className="w-3 h-3" />
            <span>Start</span>
          </button>
        </div>

        {/* Run 4: Warm leads */}
        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 flex flex-col justify-between hover:border-[#E07A5F]/40 transition-all">
          <div>
            <div className="flex items-center justify-between text-xs text-[#D4A373] font-mono">
              <span className="font-bold">Closing</span>
              <span>High-Intent</span>
            </div>
            <h3 className="font-semibold text-sm text-[#F4EBD9] mt-2">Warm leads</h3>
            <p className="text-xs text-[#8C7F73] mt-1 leading-relaxed">
              Reviews business owners who replied asking about pricing, booking integrations, or domain setup.
            </p>
          </div>
          <button
            onClick={() => onStartNewRun('WARM_LEADS')}
            className="mt-4 w-full py-2 rounded-lg bg-[#29221C] hover:bg-[#3D3228] text-[#F4EBD9] font-medium text-xs flex items-center justify-center gap-1.5 transition-all border border-[#3D3228]"
          >
            <Play className="w-3 h-3" />
            <span>Start</span>
          </button>
        </div>
      </div>

      {/* Live Terminal / Execution Console */}
      {currentRun && (
        <div className="bg-[#14110E] border border-[#2B241D] rounded-xl overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="px-6 py-4 border-b border-[#26211C] flex items-center justify-between bg-[#181512]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-[#F4EBD9] font-mono">{currentRun.name}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                  currentRun.status === 'RUNNING'
                    ? 'bg-[#3D2817] text-[#E07A5F] border border-[#593922]'
                    : 'bg-[#183626] text-[#68D391] border border-[#22543D]'
                }`}>
                  {currentRun.status.toLowerCase()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {currentRun.status === 'RUNNING' && (
                <button
                  onClick={() => onStopRun(currentRun.id)}
                  className="px-3 py-1 rounded bg-[#2A1D16] hover:bg-[#3D2817] text-[#E07A5F] text-xs font-mono font-medium transition-colors border border-[#E07A5F]/30 flex items-center gap-1.5"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              )}
              {currentRun.status === 'COMPLETED' && onViewPitchModal && (
                <button
                  onClick={onViewPitchModal}
                  className="px-3 py-1 rounded bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <BrandLogo className="w-3.5 h-3.5" tone="dark" />
                  <span>Review Pitch Approval</span>
                </button>
              )}
            </div>
          </div>

          {/* Next up Banner */}
          <div className="p-6 border-b border-[#26211C] bg-[#161310]">
            <p className="text-xs font-mono text-[#8C7F73]">Target Focus</p>
            <p className="text-sm text-[#F4EBD9] font-medium mt-1">
              Next up: <span className="text-[#E07A5F] font-bold">Hidamari Matcha</span>, a matcha and gelato bar in Las Vegas. 4.6 stars from 106 reviews and no website.
            </p>
            <div className="flex items-center gap-2 mt-3 text-xs text-[#8C7F73] font-mono">
              <span className="w-2 h-2 rounded-full bg-[#E07A5F] animate-pulse" />
              <span>{currentRun.currentStep || 'Worker running...'}</span>
            </div>
          </div>

          {/* Terminal Step-by-Step Output */}
          <div className="p-6 font-mono text-xs space-y-3.5 bg-[#12100E]">
            {currentRun.steps.map((st, idx) => (
              <div key={idx} className="flex items-start gap-3 leading-relaxed">
                <span className={`shrink-0 font-bold ${
                  st.status === 'done' ? 'text-[#68D391]' : st.status === 'active' ? 'text-[#E07A5F]' : 'text-[#8C7F73]'
                }`}>
                  {st.status === 'done' ? '✓' : st.status === 'active' ? '▸' : '○'}
                </span>
                <div>
                  <span className="text-[#C4B5A5] font-semibold mr-2">Step {st.stepNumber}:</span>
                  <span className="text-[#E07A5F] mr-2">{st.action}</span>
                  <span className="text-[#8C7F73]">{st.detail}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Live site ready box */}
          {currentRun.status === 'COMPLETED' && (
            <div className="p-5 bg-[#1A1612] border-t border-[#26211C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#68D391]">Site is live at hidamarimatcha.vercel.app</p>
                <p className="text-xs text-[#8C7F73] mt-0.5">Pitch drafted and awaiting your approval in Controlled Mode.</p>
              </div>
              <div className="flex items-center gap-2">
                {onViewSite && (
                  <button
                    onClick={() => onViewSite('hidamari-matcha')}
                    className="px-3 py-1.5 rounded bg-[#29221C] hover:bg-[#3D3228] text-[#F4EBD9] text-xs font-medium transition-colors border border-[#3D3228] flex items-center gap-1.5"
                  >
                    <span>Inspect Site</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
                {onViewPitchModal && (
                  <button
                    onClick={onViewPitchModal}
                    className="px-3.5 py-1.5 rounded bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-semibold transition-all shadow-sm"
                  >
                    Review Pitch Email
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

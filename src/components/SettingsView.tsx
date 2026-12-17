import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Volume2, 
  Clock, 
  Globe, 
  Key, 
  CheckCircle2, 
  Sliders,
  DollarSign
} from 'lucide-react';
import { PlatformSettings } from '../types.ts';

interface SettingsViewProps {
  settings: PlatformSettings;
  onUpdateSettings: (newSettings: Partial<PlatformSettings>) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings
}) => {
  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Settings</h2>
        <p className="text-xs text-[#9E9084] mt-1">
          Choose how Gig Scout operates before acting, and when it writes follow-ups.
        </p>
      </div>

      <div className="space-y-6">
        {/* Autonomy Setting (Mirroring video at 02:20) */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Autonomy Mode</h3>
            <p className="text-xs text-[#8C7F73] max-w-md leading-relaxed">
              How much Gig Scout asks before acting. In <strong className="text-[#C4B5A5]">Controlled</strong> mode, routine research and site drafts occur automatically, but external publishing and pitches require your approval.
            </p>
          </div>
          <select
            value={settings.autonomyMode}
            onChange={(e) => onUpdateSettings({ autonomyMode: e.target.value as any })}
            className="px-3.5 py-2 rounded-lg bg-[#221B16] border border-[#332A22] text-xs font-semibold text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
          >
            <option value="CONTROLLED">Asks first (Controlled - recommended)</option>
            <option value="AUTOPILOT">Auto (Autopilot)</option>
            <option value="MANUAL">Never (Manual)</option>
          </select>
        </div>

        {/* AI Model Setting (Mirroring video at 02:21) */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Intelligence Model</h3>
            <p className="text-xs text-[#8C7F73] max-w-md leading-relaxed">
              Model used for business research synthesis, bespoke code generation, and reply drafting.
            </p>
          </div>
          <span className="font-mono text-xs px-3 py-1.5 rounded-lg bg-[#221B16] border border-[#332A22] text-[#E07A5F] font-bold">
            gemini-3.8-flash (Default)
          </span>
        </div>

        {/* Currency & Region (Pakistan PKR vs Global USD) */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Default Currency & Localization</h3>
            <p className="text-xs text-[#8C7F73] max-w-md leading-relaxed">
              Default currency for proposals, website pricing tables, and invoice calculations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onUpdateSettings({ defaultCurrency: 'PKR', defaultCountry: 'PK' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                settings.defaultCurrency === 'PKR'
                  ? 'bg-[#E07A5F] text-[#12100E] shadow-sm'
                  : 'bg-[#221B16] text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
            >
              PKR (Pakistani Rupee ₨)
            </button>
            <button
              onClick={() => onUpdateSettings({ defaultCurrency: 'USD', defaultCountry: 'US' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                settings.defaultCurrency === 'USD'
                  ? 'bg-[#E07A5F] text-[#12100E] shadow-sm'
                  : 'bg-[#221B16] text-[#8C7F73] hover:text-[#F4EBD9]'
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        {/* Announce Runs Out Loud (Mirroring video at 02:22) */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Announce runs out loud</h3>
            <p className="text-xs text-[#8C7F73] max-w-md leading-relaxed">
              When a run finishes or needs your approval, Gig Scout speaks aloud in its built-in voice.
            </p>
          </div>
          <button
            onClick={() => onUpdateSettings({ announceVoice: !settings.announceVoice })}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              settings.announceVoice ? 'bg-[#E07A5F]' : 'bg-[#2B231D]'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                settings.announceVoice ? 'right-1' : 'left-1'
              }`}
            />
          </button>
        </div>

        {/* Daily Follow-ups Schedule (Mirroring video at 02:25) */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F4EBD9]">Daily follow-ups schedule</h3>
            <p className="text-xs text-[#8C7F73] max-w-md leading-relaxed">
              Gig Scout writes the day's follow-ups at this time. You review and approve each one in Conversations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-3 py-1.5 rounded-lg bg-[#221B16] border border-[#332A22] text-[#F4EBD9]">
              {settings.dailyFollowupTime}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#68D391]" />
          </div>
        </div>

        {/* Integration Statuses */}
        <div className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] space-y-4">
          <h3 className="text-sm font-semibold text-[#F4EBD9] flex items-center gap-2">
            <Key className="w-4 h-4 text-[#D4A373]" />
            <span>Infrastructure & API Adapters</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#241F1A] flex items-center justify-between">
              <span className="text-[#C4B5A5]">Google Places API</span>
              <span className="font-mono text-[#68D391] font-bold">● Connected</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#241F1A] flex items-center justify-between">
              <span className="text-[#C4B5A5]">Gemini AI Studio</span>
              <span className="font-mono text-[#68D391] font-bold">● Server-Side Active</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#241F1A] flex items-center justify-between">
              <span className="text-[#C4B5A5]">Resend Email Adapter</span>
              <span className="font-mono text-[#68D391] font-bold">● Configured</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#14110E] border border-[#241F1A] flex items-center justify-between">
              <span className="text-[#C4B5A5]">Edge Hosting (Vercel/CF)</span>
              <span className="font-mono text-[#68D391] font-bold">● Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { 
  LayoutDashboard, 
  Inbox, 
  GitCommitVertical, 
  Compass, 
  PlayCircle, 
  Globe, 
  MessageSquareCode, 
  Receipt, 
  Sliders, 
  HelpCircle,
  Sparkles,
  ShieldCheck,
  X
} from 'lucide-react';
import { PlatformSettings } from '../types.ts';

export type ActiveTab = 
  | 'dashboard' 
  | 'inbox' 
  | 'pipeline' 
  | 'find-leads' 
  | 'runs' 
  | 'website-studio' 
  | 'website-library'
  | 'conversations' 
  | 'clients' 
  | 'settings' 
  | 'help';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  replyCount: number;
  runningJobsCount: number;
  templateCount?: number;
  settings: PlatformSettings;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  replyCount,
  runningJobsCount,
  templateCount = 10,
  settings,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'dashboard' as ActiveTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inbox' as ActiveTab, label: 'Inbox', icon: Inbox, badge: replyCount > 0 ? replyCount : undefined },
    { id: 'pipeline' as ActiveTab, label: 'Pipeline', icon: GitCommitVertical },
    { id: 'find-leads' as ActiveTab, label: 'Find leads', icon: Compass },
    { id: 'runs' as ActiveTab, label: 'Runs', icon: PlayCircle, badge: runningJobsCount > 0 ? runningJobsCount : undefined },
    { id: 'website-studio' as ActiveTab, label: 'Website Studio', icon: Globe },
    { id: 'website-library' as ActiveTab, label: 'Website Library', icon: Sparkles, badge: templateCount },
    { id: 'conversations' as ActiveTab, label: 'Conversations', icon: MessageSquareCode },
    { id: 'clients' as ActiveTab, label: 'Clients & Billing', icon: Receipt },
    { id: 'settings' as ActiveTab, label: 'Settings', icon: Sliders },
    { id: 'help' as ActiveTab, label: 'Help', icon: HelpCircle },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full bg-[#14110E] select-none">
      <div>
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#E07A5F] to-[#C58940] flex items-center justify-center shadow-lg shadow-[#E07A5F]/20 text-white font-bold text-lg font-serif">
              G
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-base text-[#F4EBD9] tracking-tight">Gig Scout</span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#2B231D] text-[#E07A5F] border border-[#E07A5F]/30">Agency</span>
              </div>
              <p className="text-xs text-[#9E9084] font-medium">Autonomous Operating System</p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#29221C] text-[#F4EBD9] shadow-sm shadow-black/40 font-semibold'
                    : 'text-[#9E9084] hover:text-[#F4EBD9] hover:bg-[#1E1915]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-[#E07A5F]' : 'text-[#84786E]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#E07A5F] text-[#14110E] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Autonomy / Engine Status Card */}
      <div className="p-4 m-3 rounded-xl bg-[#1A1612] border border-[#2B241D]">
        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center gap-1.5 text-[#D4A373]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E07A5F]" />
            <span className="font-medium text-[#F4EBD9]">{settings.autonomyMode === 'CONTROLLED' ? 'Controlled' : settings.autonomyMode}</span>
          </div>
          <span className="text-[10px] font-mono text-[#9E9084]">Asks first</span>
        </div>
        <p className="text-[11px] text-[#8C7F73] leading-relaxed">
          Routine intelligence runs automatically. Deployments, outreach, and billing require approval.
        </p>
        <div className="mt-3 pt-2.5 border-t border-[#2B241D] flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-[#9E9084]">
            <Sparkles className="w-3 h-3 text-[#E07A5F]" />
            <span className="font-mono text-[10px] text-[#C4B5A5]">{settings.geminiModel}</span>
          </div>
          <span className="text-[10px] font-mono text-[#68D391]">Active</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-[#26211C] flex-col h-screen sticky top-0 select-none z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Off-Canvas Drawer with Backdrop */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 border-r border-[#26211C] animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

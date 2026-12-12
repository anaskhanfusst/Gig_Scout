import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Compass, BookmarkCheck, GitCommitVertical, Globe, Sparkles,
  Send, Inbox, Briefcase, FolderKanban, Receipt, Wallet, User, Sliders, LogOut,
  Menu, X, Bell, ExternalLink,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { useDb } from '../services/mockDb.ts';
import { notificationService } from '../services/marketplaceServices.ts';
import { Avatar } from '../components/ui/index.tsx';

export const FreelancerLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const fpId = session?.freelancerProfile?.id;
  const unreadNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id && !n.read) : [];
  const myNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id).slice(0, 8) : [];
  const openReqsCount = fpId
    ? db.requirements.filter(
        (r) => r.status === 'OPEN' && (r.visibility === 'PUBLIC' || r.invitedFreelancerIds.includes(fpId))
      ).length
    : 0;
  const savedLeadsCount = fpId
    ? db.businesses.filter((b) => (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === fpId && db.leadMeta[b.id]?.saved).length
    : 0;

  const sections: Array<{
    label: string;
    items: Array<{ to: string; end?: boolean; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }>;
  }> = [
    {
      label: 'Overview',
      items: [{ to: '/f', end: true, label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'External Leads',
      items: [
        { to: '/f/discover', label: 'Find Businesses', icon: Compass },
        { to: '/f/leads', label: 'My Leads', icon: BookmarkCheck, badge: savedLeadsCount || undefined },
        { to: '/f/pipeline', label: 'Pipeline', icon: GitCommitVertical },
        { to: '/f/studio', label: 'Website Studio', icon: Globe },
        { to: '/f/library', label: 'Website Library', icon: Sparkles },
        { to: '/f/outreach', label: 'Outreach', icon: Send },
        { to: '/f/inbox', label: 'Inbox & Follow-ups', icon: Inbox },
      ],
    },
    {
      label: 'Marketplace',
      items: [
        { to: '/f/marketplace', label: 'Customer Requests', icon: Briefcase, badge: openReqsCount || undefined },
        { to: '/f/projects', label: 'Projects', icon: FolderKanban },
      ],
    },
    {
      label: 'Business',
      items: [
        { to: '/f/clients', label: 'Clients & Billing', icon: Receipt },
        { to: '/f/earnings', label: 'Earnings', icon: Wallet },
        { to: '/f/profile', label: 'My Profile', icon: User },
        { to: '/f/settings', label: 'Settings', icon: Sliders },
      ],
    },
  ];

  const pageTitle = (() => {
    const p = location.pathname;
    if (p === '/f') return 'Freelancer Dashboard';
    if (p.startsWith('/f/discover')) return 'Business Discovery';
    if (p.startsWith('/f/leads')) return 'My Selected Leads';
    if (p.startsWith('/f/pipeline')) return 'Lead Pipeline';
    if (p.startsWith('/f/studio')) return 'Website Studio';
    if (p.startsWith('/f/library')) return 'Website Library';
    if (p.startsWith('/f/outreach')) return 'Client Outreach';
    if (p.startsWith('/f/inbox')) return 'Inbox & Follow-ups';
    if (p.startsWith('/f/marketplace')) return 'Marketplace Inbox';
    if (p.startsWith('/f/projects')) return 'Projects';
    if (p.startsWith('/f/clients')) return 'Clients & Billing';
    if (p.startsWith('/f/earnings')) return 'Earnings';
    if (p.startsWith('/f/profile')) return 'Profile & Portfolio';
    if (p.startsWith('/f/settings')) return 'Settings';
    return 'Freelancer Portal';
  })();

  const sidebar = (
    <div className="flex flex-col h-full bg-[#14110E] text-[#F4EBD9]">
      <div className="p-5 flex items-center justify-between border-b border-[#241E19]">
        <button onClick={() => navigate('/f')} className="flex items-center gap-2.5 text-left cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#E07A5F] to-[#C58940] flex items-center justify-center font-serif font-bold text-[#12100E]">
            G
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm">Gig Scout</span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#2B231D] text-[#E07A5F]">Pro</span>
            </div>
            <p className="text-[10px] text-[#8C7F73]">Freelancer Portal</p>
          </div>
        </button>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((sec) => (
          <div key={sec.label}>
            <div className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-wider text-[#6F6358]">{sec.label}</div>
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#29221C] text-[#F4EBD9] font-semibold'
                          : 'text-[#9E9084] hover:text-[#F4EBD9] hover:bg-[#1E1915]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#E07A5F]' : 'text-[#84786E]'}`} />
                          {item.label}
                        </span>
                        {item.badge !== undefined && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[#E07A5F] text-[#14110E] font-bold">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#241E19]">
        {session && (
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#1A1612] border border-[#2B241D]">
            <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate">{session.user.name}</div>
              <div className="text-[10px] text-[#8C7F73] truncate">{session.user.email}</div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 rounded-lg text-[#8C7F73] hover:text-red-300 cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#12100E] text-[#F4EBD9] flex">
      <aside className="hidden lg:flex w-60 shrink-0 border-r border-[#26211C] h-screen sticky top-0">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[85vw] h-full border-r border-[#26211C] z-10">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 px-4 sm:px-6 border-b border-[#26211C] bg-[#12100E]/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#1F1915] border border-[#2B241D] text-[#C4B5A5] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-sm sm:text-base font-semibold truncate">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            {session?.freelancerProfile && (
              <button
                onClick={() => navigate(`/dev/${session.freelancerProfile!.username}`)}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1F1915] border border-[#2B241D] text-[11px] text-[#C4B5A5] hover:text-[#F4EBD9] cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#E07A5F]" /> Public Profile
              </button>
            )}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen && session) notificationService.markAllRead(session.user.id);
                }}
                className="relative p-2 rounded-lg bg-[#1F1915] border border-[#2B241D] text-[#C4B5A5] hover:text-[#F4EBD9] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E07A5F] text-[#12100E] text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-[#181512] border border-[#332A22] shadow-2xl p-3 z-50">
                  <div className="text-xs font-semibold mb-2">Notifications</div>
                  {myNotifs.length === 0 ? (
                    <div className="text-xs text-[#8C7F73] py-4 text-center">No notifications yet.</div>
                  ) : (
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {myNotifs.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[#201B16] hover:bg-[#2A221C] text-xs text-[#E5D7C3] cursor-pointer"
                        >
                          {n.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

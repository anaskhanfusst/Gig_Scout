import React, { useCallback, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Search, FileText, Handshake, MessageSquare, Users,
  FolderKanban, Star, Settings, LogOut, Bell, Menu, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { useDb } from '../services/mockDb.ts';
import { notificationService } from '../services/marketplaceServices.ts';
import { Avatar } from '../components/ui/index.tsx';
import { BrandLogoBadge } from '../components/BrandLogo.tsx';
import { ThemeBackgroundSpheres, ThemeSwitcher } from '../components/ThemeShell.tsx';
import { LayoutSidebarProvider } from '../hooks/useLayoutSidebar.tsx';

export const CustomerLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [immersiveCount, setImmersiveCount] = useState(0);
  const isImmersive = immersiveCount > 0;
  const enterImmersive = useCallback(() => {
    setImmersiveCount((c) => c + 1);
    return () => setImmersiveCount((c) => Math.max(0, c - 1));
  }, []);

  const unreadNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id && !n.read) : [];
  const myNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id).slice(0, 8) : [];

  const cpId = session?.customerProfile?.id;
  const openReqsCount = cpId
    ? db.requirements.filter((r) => r.customerId === cpId && r.status === 'OPEN').length
    : 0;
  const pendingPropsCount = cpId
    ? db.proposals.filter(
        (p) =>
          db.requirements.some((r) => r.id === p.requirementId && r.customerId === cpId) &&
          (p.status === 'SUBMITTED' || p.status === 'COUNTERED')
      ).length
    : 0;

  const sections: Array<{
    label: string;
    items: Array<{
      to: string;
      end?: boolean;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
      match?: (path: string) => boolean;
    }>;
  }> = [
    {
      label: 'Overview',
      items: [{ to: '/c', end: true, label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'Marketplace',
      items: [
        { to: '/c/developers', label: 'Find Developers', icon: Search, match: (p) => p.startsWith('/c/developers') || p.startsWith('/c/compare') },
        { to: '/c/requirements', label: 'My Requirements', icon: FileText, badge: openReqsCount || undefined },
        { to: '/c/proposals', label: 'Proposals', icon: Handshake, badge: pendingPropsCount || undefined },
        { to: '/c/messages', label: 'Conversations', icon: MessageSquare },
      ],
    },
    {
      label: 'Projects & Hiring',
      items: [
        { to: '/c/hired', label: 'Hired', icon: Users },
        { to: '/c/projects', label: 'My Projects', icon: FolderKanban },
        { to: '/c/reviews', label: 'Reviews', icon: Star },
      ],
    },
    {
      label: 'Account',
      items: [{ to: '/c/settings', label: 'Settings', icon: Settings }],
    },
  ];

  const mobileNavItems = [
    { to: '/c', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/c/developers', label: 'Developers', icon: Search, match: (p: string) => p.startsWith('/c/developers') || p.startsWith('/c/compare') },
    { to: '/c/requirements', label: 'Requests', icon: FileText, badge: openReqsCount || undefined },
    { to: '/c/proposals', label: 'Proposals', icon: Handshake, badge: pendingPropsCount || undefined },
    { to: '/c/projects', label: 'Projects', icon: FolderKanban },
  ];

  const pageTitle = (() => {
    const p = location.pathname;
    if (p === '/c') return 'Customer Dashboard';
    if (p.startsWith('/c/developers')) return 'Find Developers';
    if (p.startsWith('/c/compare')) return 'Compare Developers';
    if (p.startsWith('/c/requirements')) return 'My Requirements';
    if (p.startsWith('/c/proposals')) return 'Proposals';
    if (p.startsWith('/c/messages')) return 'Conversations';
    if (p.startsWith('/c/hired')) return 'Hired Developers';
    if (p.startsWith('/c/projects')) return 'My Projects';
    if (p.startsWith('/c/reviews')) return 'Reviews';
    if (p.startsWith('/c/settings')) return 'Settings';
    return 'Customer Portal';
  })();

  const sidebar = (
    <div className="flex flex-col h-full w-full gs-surface overflow-hidden">
      <div className="h-[59px] px-4 shrink-0 flex items-center justify-between border-b border-[var(--gs-divider)]">
        <button onClick={() => navigate('/c')} className="flex items-center gap-2.5 text-left cursor-pointer">
          <BrandLogoBadge size="md" />
          <div>
            <div className="font-bold text-sm text-[var(--gs-text-heading)] leading-tight">Gig Scout</div>
            <p className="text-[10px] text-[var(--gs-text-muted)]">Customer Portal</p>
          </div>
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className={`${mobileOpen ? 'inline-flex' : 'lg:hidden'} p-1 text-[var(--gs-text-muted)] hover:text-[var(--gs-text-heading)] cursor-pointer`}
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {sections.map((sec) => (
          <div key={sec.label}>
            <div className="px-2.5 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider gs-section-label">
              {sec.label}
            </div>
            <div className="space-y-1.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => {
                      const on = item.match ? item.match(location.pathname) : isActive;
                      return `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        on ? 'gs-nav-item-active font-semibold' : 'gs-nav-item'
                      }`;
                    }}
                  >
                    {({ isActive }) => {
                      const on = item.match ? item.match(location.pathname) : isActive;
                      return (
                        <>
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${on ? 'text-white' : 'text-[var(--gs-text-secondary)]'}`} />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge !== undefined && (
                            <span
                              className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                                on ? 'bg-white/20 text-white' : 'text-[var(--gs-text-secondary)]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[var(--gs-divider)]">
        {session && (
          <div className="flex items-center gap-2.5 p-2 rounded-xl gs-surface-inner">
            <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate text-[var(--gs-text-heading)]">{session.user.name}</div>
              <div className="text-[10px] text-[var(--gs-text-muted)] truncate">{session.user.email}</div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 rounded-lg text-[var(--gs-text-muted)] hover:text-red-500 cursor-pointer"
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
    <LayoutSidebarProvider
      drawerOpen={mobileOpen}
      setDrawerOpen={setMobileOpen}
      isImmersive={isImmersive}
      enterImmersive={enterImmersive}
    >
      <div className="h-screen overflow-hidden gs-shell flex relative">
        <ThemeBackgroundSpheres />
        {!isImmersive && (
          <aside className="hidden lg:flex w-60 shrink-0 h-screen p-3 pr-0 relative z-10">{sidebar}</aside>
        )}

        <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-20">
          <header className="h-14 lg:h-[72px] shrink-0 px-4 sm:px-6 border-b border-[var(--gs-divider)] bg-[var(--gs-surface-header)] flex items-center justify-between gap-3 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className={`${isImmersive ? '' : 'lg:hidden'} p-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-[var(--gs-text-primary)] cursor-pointer`}
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            <h1 className="text-sm sm:text-base font-bold text-[var(--gs-text-heading)] truncate">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen && session) notificationService.markAllRead(session.user.id);
                }}
                className="relative p-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-[var(--gs-text-primary)] hover:bg-[var(--gs-surface-hover)] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full gs-pill-accent text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl gs-surface-solid shadow-xl p-3 z-50">
                  <div className="text-xs font-semibold mb-2 text-[var(--gs-text-heading)]">Notifications</div>
                  {myNotifs.length === 0 ? (
                    <div className="text-xs text-[var(--gs-text-muted)] py-4 text-center">No notifications yet.</div>
                  ) : (
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {myNotifs.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className="w-full text-left p-2.5 rounded-xl gs-surface-inner hover:bg-[var(--gs-surface-hover)] text-xs text-[var(--gs-text-primary)] cursor-pointer"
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

        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
            <Outlet />
          </div>
        </main>

        {/* Mobile App Bottom Navigation */}
        <nav
          aria-label="Customer mobile navigation"
          className="md:hidden shrink-0 bg-[var(--gs-surface-solid)] border-t border-[var(--gs-border)] grid grid-cols-5 z-30"
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => {
                  const on = item.match ? item.match(location.pathname) : isActive;
                  return `relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                    on ? 'text-[var(--gs-accent)] font-semibold' : 'text-[var(--gs-text-muted)]'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const on = item.match ? item.match(location.pathname) : isActive;
                  return (
                    <>
                      {on && <span className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[var(--gs-accent)]" />}
                      <span className="relative">
                        <Icon className="w-4 h-4" />
                        {item.badge !== undefined && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[14px] h-[14px] px-1 rounded-full gs-pill-accent text-[8px] font-bold flex items-center justify-center">
                            {item.badge}
                          </span>
                        )}
                      </span>
                      <span className="truncate max-w-full px-1">{item.label}</span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-[70] flex">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
            <div className="relative w-64 max-w-[85vw] h-full p-2 z-10">{sidebar}</div>
          </div>
        )}
      </div>
    </LayoutSidebarProvider>
  );
};

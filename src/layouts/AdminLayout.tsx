import React, { useCallback, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Globe, FolderKanban, Star, Award,
  Tags, CreditCard, BarChart3, ShieldAlert, Sliders, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { Avatar } from '../components/ui/index.tsx';
import { BrandLogoBadge } from '../components/BrandLogo.tsx';
import { ThemeBackgroundSpheres, ThemeSwitcher } from '../components/ThemeShell.tsx';
import { LayoutSidebarProvider } from '../hooks/useLayoutSidebar.tsx';

export function AdminLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [immersiveCount, setImmersiveCount] = useState(0);
  const isImmersive = immersiveCount > 0;
  const enterImmersive = useCallback(() => {
    setImmersiveCount((c) => c + 1);
    return () => setImmersiveCount((c) => Math.max(0, c - 1));
  }, []);

  const navItems = [
    { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/freelancers', label: 'Freelancers', icon: Users },
    { to: '/admin/customers', label: 'Customers', icon: Building2 },
    { to: '/admin/leads', label: 'Leads Monitor', icon: Building2 },
    { to: '/admin/demos', label: 'Demo Websites', icon: Globe },
    { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { to: '/admin/reviews', label: 'Reviews', icon: Star },
    { to: '/admin/rankings', label: 'Rankings', icon: Award },
    { to: '/admin/categories', label: 'Skills & Categories', icon: Tags },
    { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/disputes', label: 'Disputes', icon: ShieldAlert },
    { to: '/admin/settings', label: 'Platform Settings', icon: Sliders },
  ];

  const sidebar = (
    <div className="flex flex-col h-full w-full gs-surface overflow-hidden">
      <div className="h-[59px] px-4 shrink-0 flex items-center justify-between border-b border-[var(--gs-divider)]">
        <div className="flex items-center gap-2.5">
          <BrandLogoBadge size="md" />
          <div>
            <div className="text-sm font-bold text-[var(--gs-text-heading)]">Gig Scout Admin</div>
            <div className="text-[10px] text-[var(--gs-text-muted)]">Operations Console</div>
          </div>
        </div>
        <button onClick={() => setMobileOpen(false)} className={`${mobileOpen ? 'inline-flex' : 'lg:hidden'} p-1 text-[var(--gs-text-muted)] cursor-pointer`} aria-label="Close menu">
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <div className="px-2.5 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider gs-section-label">Administration</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  isActive ? 'gs-nav-item-active font-semibold' : 'gs-nav-item'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[var(--gs-text-secondary)]'}`} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-[var(--gs-divider)]">
        {session && (
          <div className="flex items-center gap-2 p-2 rounded-xl gs-surface-inner">
            <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate text-[var(--gs-text-heading)]">{session.user.name}</div>
              <div className="text-[10px] text-[var(--gs-text-muted)]">Administrator</div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 text-[var(--gs-text-muted)] hover:text-red-500 cursor-pointer"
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
          <header className="h-14 lg:h-[72px] shrink-0 px-4 sm:px-6 border-b border-[var(--gs-divider)] bg-[var(--gs-surface-header)] flex items-center justify-between gap-3 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={() => setMobileOpen(true)} className={`${isImmersive ? '' : 'lg:hidden'} p-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] cursor-pointer`} aria-label="Open menu">
                <Menu className="w-4 h-4" />
              </button>
            <h1 className="text-sm sm:text-base font-bold text-[var(--gs-text-heading)] truncate">Admin Control Panel</h1>
          </div>
          <ThemeSwitcher />
        </header>
        <main className="flex-1 p-4 sm:p-6 min-w-0 overflow-y-auto">
          <Outlet />
        </main>

        {/* Mobile App Bottom Navigation */}
        <nav
          aria-label="Admin mobile navigation"
          className="md:hidden shrink-0 bg-[var(--gs-surface-solid)] border-t border-[var(--gs-border)] grid grid-cols-5 z-30"
        >
          {[
            { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
            { to: '/admin/freelancers', label: 'Devs', icon: Users },
            { to: '/admin/customers', label: 'Clients', icon: Building2 },
            { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
            { to: '/admin/payments', label: 'Payments', icon: CreditCard },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                    isActive ? 'text-[var(--gs-accent)] font-semibold' : 'text-[var(--gs-text-muted)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[var(--gs-accent)]" />}
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-full px-1">{item.label}</span>
                  </>
                )}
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
}

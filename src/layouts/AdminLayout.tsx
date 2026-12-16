import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Globe, FolderKanban, Star, Award,
  Tags, CreditCard, BarChart3, ShieldAlert, Sliders, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { Avatar } from '../components/ui/index.tsx';
import { BrandLogoBadge } from '../components/BrandLogo.tsx';
import { ThemeBackgroundSpheres, ThemeSwitcher } from '../components/ThemeShell.tsx';

export const AdminLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <div className="flex flex-col h-full gs-surface overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b border-[var(--gs-divider)]">
        <div className="flex items-center gap-2.5">
          <BrandLogoBadge size="md" />
          <div>
            <div className="text-sm font-bold text-[var(--gs-text-heading)]">Gig Scout Admin</div>
            <div className="text-[10px] text-[var(--gs-text-muted)]">Operations Console</div>
          </div>
        </div>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-[var(--gs-text-muted)] cursor-pointer">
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
    <div className="min-h-screen gs-shell flex relative">
      <ThemeBackgroundSpheres />
      <aside className="hidden lg:flex w-60 shrink-0 h-screen sticky top-0 p-3 pr-0 z-20">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[85vw] h-full p-2 z-10">{sidebar}</div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="h-14 px-4 sm:px-6 border-b border-[var(--gs-divider)] bg-[var(--gs-surface-header)] flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] cursor-pointer">
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[var(--gs-text-heading)] truncate">Admin Control Panel</h1>
          </div>
          <ThemeSwitcher />
        </header>
        <main className="flex-1 p-4 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

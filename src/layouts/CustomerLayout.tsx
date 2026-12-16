import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Search, FileText, Handshake, MessageSquare, Users,
  FolderKanban, Star, Settings, LogOut, Bell,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { useDb } from '../services/mockDb.ts';
import { notificationService } from '../services/marketplaceServices.ts';
import { Avatar } from '../components/ui/index.tsx';
import { BrandLogoBadge } from '../components/BrandLogo.tsx';
import { ThemeBackgroundSpheres, ThemeSwitcher } from '../components/ThemeShell.tsx';

export const CustomerLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id && !n.read) : [];
  const myNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id).slice(0, 8) : [];

  const navItems = [
    { to: '/c', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/c/developers', label: 'Find Developers', icon: Search },
    { to: '/c/requirements', label: 'My Requirements', icon: FileText },
    { to: '/c/proposals', label: 'Proposals', icon: Handshake },
    { to: '/c/messages', label: 'Conversations', icon: MessageSquare },
    { to: '/c/hired', label: 'Hired', icon: Users },
    { to: '/c/projects', label: 'My Projects', icon: FolderKanban },
    { to: '/c/reviews', label: 'Reviews', icon: Star },
    { to: '/c/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen gs-shell flex flex-col relative">
      <ThemeBackgroundSpheres />
      {/* Top Navbar (unified Light/Dark design system) */}
      <header className="sticky top-0 z-30 bg-[var(--gs-surface)] border-b border-[var(--gs-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/c')} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <BrandLogoBadge size="md" />
            <div className="text-left">
              <div className="font-bold text-sm text-[var(--gs-text-heading)] leading-tight">Gig Scout</div>
              <div className="text-[10px] text-[var(--gs-text-muted)]">Hire Developers</div>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-1.5">
            {navItems.slice(0, 7).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'gs-nav-item-active font-semibold'
                      : 'gs-nav-item'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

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

            {session && (
              <div className="flex items-center gap-2 pl-2 border-l border-[var(--gs-divider)]">
                <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
                <span className="hidden sm:inline text-xs font-medium text-[var(--gs-text-heading)]">{session.user.name}</span>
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

        {/* Tablet/medium secondary scrollable nav */}
        <div className="hidden md:flex xl:hidden max-w-7xl mx-auto px-4 gap-1.5 pb-2 overflow-x-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-2.5 py-1 rounded-xl text-xs whitespace-nowrap transition-colors ${
                  isActive ? 'gs-nav-item-active font-semibold' : 'gs-nav-item'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10 relative z-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[var(--gs-surface-solid)] border-t border-[var(--gs-border)] grid grid-cols-5 z-30">
        {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[6]].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${
                  isActive ? 'text-[var(--gs-accent)] font-semibold' : 'text-[var(--gs-text-muted)]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-1">{item.label.replace('My ', '').replace('Find ', '')}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

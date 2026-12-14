import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Compass, Users, Send, MessagesSquare, FolderKanban, Images, Medal, Menu, X, Bell, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { useDb } from '../services/mockDb.ts';
import { notificationService } from '../services/marketplaceServices.ts';
import { pointsService } from '../services/pointsService.ts';
import { Avatar } from '../components/ui/index.tsx';

const NAV = [
  { to: '/f', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/f/discover', label: 'Find Businesses', icon: Compass },
  { to: '/f/customers', label: 'Customers', icon: Users },
  { to: '/f/outreach', label: 'Demo & Outreach', icon: Send },
  { to: '/f/chats', label: 'AI Chats', icon: MessagesSquare },
  { to: '/f/work', label: 'Projects & Billing', icon: FolderKanban },
  { to: '/f/portfolio', label: 'Portfolio', icon: Images },
  { to: '/f/points', label: 'Points & Rank', icon: Medal },
];

export const FreelancerLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const db = useDb();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const fpId = session?.freelancerProfile?.id;
  const unread = session ? db.notifications.filter((n) => n.userId === session.user.id && !n.read) : [];
  const myNotifs = session ? db.notifications.filter((n) => n.userId === session.user.id).slice(0, 8) : [];
  const drafts = fpId
    ? db.demos.filter((d) => d.freelancerId === fpId && d.status === 'DRAFT').length
    : 0;
  const attention = fpId ? db.chats.filter((c) => c.freelancerId === fpId && (c.unread || c.mode === 'ATTENTION')).length : 0;
  const overdue = fpId ? db.invoices.filter((i) => i.freelancerId === fpId && i.status === 'OVERDUE').length : 0;
  const rank = fpId ? pointsService.rank(fpId) : null;
  const total = fpId ? pointsService.total(fpId) : 0;

  const title = (() => {
    const p = location.pathname;
    if (p === '/f') return 'Dashboard';
    if (p.startsWith('/f/discover')) return 'Find Businesses';
    if (p.startsWith('/f/customers')) return 'Customers';
    if (p.startsWith('/f/outreach')) return 'Demo & Outreach';
    if (p.startsWith('/f/chats')) return 'AI Chats';
    if (p.startsWith('/f/work')) return 'Projects & Billing';
    if (p.startsWith('/f/portfolio')) return 'Portfolio';
    if (p.startsWith('/f/points')) return 'Points & Rank';
    if (p.startsWith('/f/profile')) return 'Profile';
    if (p.startsWith('/f/settings')) return 'Settings';
    return 'Freelancer';
  })();

  const badgeFor = (to: string) => {
    if (to === '/f/outreach' && drafts > 0) return drafts;
    if (to === '/f/chats' && attention > 0) return attention;
    if (to === '/f/work' && overdue > 0) return overdue;
    return undefined;
  };

  const sidebar = (
    <div className="flex flex-col h-full bg-[#100E0C] text-[#F4EDE4]">
      <div className="px-4 h-14 flex items-center justify-between border-b border-[#2C2622]">
        <button onClick={() => navigate('/f')} className="flex items-center gap-2.5 text-left cursor-pointer">
          <span className="w-7 h-7 border border-[#3A332C] flex items-center justify-center font-serif text-sm">G</span>
          <span>
            <span className="block text-[13px] font-semibold tracking-tight">Gig Scout</span>
            <span className="block text-[10px] text-[#8D8176]">F-7 desk</span>
          </span>
        </button>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-[#8D8176] cursor-pointer" aria-label="Close menu">
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        {NAV.map((item) => {
          const Icon = item.icon;
          const badge = badgeFor(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-2.5 py-2 mb-0.5 text-[13px] border-l-2 ${
                  isActive
                    ? 'border-[#F3EADF] bg-[#1A1714] text-[#F7F1E8]'
                    : 'border-transparent text-[#A3988C] hover:text-[#F7F1E8] hover:bg-[#161310]'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
              {badge !== undefined && <span className="text-[11px] tabular-nums text-[#E4C7A8]">{badge}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#2C2622] space-y-2">
        <button
          type="button"
          onClick={() => navigate('/f/settings')}
          className="flex items-center gap-2 px-2 text-[12px] text-[#8D8176] hover:text-[#F4EDE4] cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" /> Settings
        </button>
        {session && (
          <div className="flex items-center gap-2.5 px-2 py-2 border border-[#2C2622]">
            <button type="button" onClick={() => navigate('/f/profile')} className="cursor-pointer" aria-label="Profile">
              <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
            </button>
            <button type="button" onClick={() => navigate('/f/points')} className="min-w-0 flex-1 text-left cursor-pointer">
              <div className="text-[12px] font-medium truncate">{session.user.name}</div>
              <div className="text-[11px] text-[#8D8176] truncate">
                {rank?.current.name} · {total} pts
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1 text-[#8D8176] hover:text-[#F4EDE4] cursor-pointer"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0E0C0B] text-[#F4EDE4] flex">
      <aside className="hidden lg:flex w-[232px] shrink-0 border-r border-[#2C2622] h-screen sticky top-0">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[85vw] h-full border-r border-[#2C2622] z-10">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 px-4 sm:px-6 border-b border-[#2C2622] flex items-center justify-between sticky top-0 z-30 bg-[#0E0C0B]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 border border-[#3A332C] text-[#C4B5A5] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-[13px] font-medium truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {session?.freelancerProfile && (
              <button
                type="button"
                onClick={() => navigate(`/dev/${session.freelancerProfile!.username}`)}
                className="hidden sm:block text-[12px] text-[#A3988C] hover:text-[#F4EDE4] cursor-pointer"
              >
                Public page
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen && session) notificationService.markAllRead(session.user.id);
                }}
                className="relative p-1.5 border border-[#3A332C] text-[#C4B5A5] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unread.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-[#F3EADF] text-[#16130F] text-[10px] font-semibold flex items-center justify-center">
                    {unread.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-[#141210] border border-[#2C2622] p-2 z-50">
                  <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176] px-2 py-1">Notifications</div>
                  {myNotifs.length === 0 ? (
                    <div className="text-[12px] text-[#8D8176] px-2 py-4">None.</div>
                  ) : (
                    myNotifs.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className="w-full text-left px-2 py-2 text-[12px] text-[#E7DCCB] hover:bg-[#1C1916] cursor-pointer"
                      >
                        {n.text}
                      </button>
                    ))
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

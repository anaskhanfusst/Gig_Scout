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
    <div className="min-h-screen bg-[#FAF6F0] text-[#2B241D] flex flex-col">
      {/* Top Navbar (lighter warm brand variant for Customers) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/c')} className="flex items-center gap-2.5 cursor-pointer shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#E07A5F] text-white font-serif font-bold flex items-center justify-center">
              G
            </div>
            <div className="text-left">
              <div className="font-bold text-sm text-[#2B241D] leading-tight">Gig Scout</div>
              <div className="text-[10px] text-[#7A6E62]">Hire Developers</div>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-1">
            {navItems.slice(0, 7).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E07A5F]/12 text-[#C2593F] font-semibold'
                      : 'text-[#6E6256] hover:text-[#2B241D] hover:bg-[#F3ECE1]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen && session) notificationService.markAllRead(session.user.id);
                }}
                className="relative p-2 rounded-lg hover:bg-[#F3ECE1] text-[#6E6256] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#E07A5F] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-white border border-[#E4DACE] shadow-xl p-3 z-50">
                  <div className="text-xs font-semibold mb-2">Notifications</div>
                  {myNotifs.length === 0 ? (
                    <div className="text-xs text-[#7A6E62] py-4 text-center">No notifications yet.</div>
                  ) : (
                    <div className="space-y-1.5 max-h-64 overflow-y-auto">
                      {myNotifs.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className="w-full text-left p-2 rounded-lg bg-[#FAF6F0] hover:bg-[#F0E8DC] text-xs text-[#2B241D] cursor-pointer"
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
              <div className="flex items-center gap-2 pl-2 border-l border-[#E6DDD0]">
                <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
                <span className="hidden sm:inline text-xs font-medium">{session.user.name}</span>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="p-1.5 rounded-lg text-[#7A6E62] hover:text-red-600 cursor-pointer"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tablet/medium secondary scrollable nav */}
        <div className="hidden md:flex xl:hidden max-w-7xl mx-auto px-4 gap-1 pb-2 overflow-x-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-2.5 py-1 rounded-lg text-xs whitespace-nowrap ${
                  isActive ? 'bg-[#E07A5F]/15 text-[#C2593F] font-semibold' : 'text-[#6E6256]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E6DDD0] grid grid-cols-5 z-30">
        {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[6]].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${
                  isActive ? 'text-[#C2593F]' : 'text-[#7A6E62]'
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

import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Globe, FolderKanban, Star, Award,
  Tags, CreditCard, BarChart3, ShieldAlert, Sliders, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { Avatar } from '../components/ui/index.tsx';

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
    <div className="flex flex-col h-full bg-[#14110E] text-[#F4EBD9]">
      <div className="p-5 flex items-center justify-between border-b border-[#241E19]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#C58940] text-[#12100E] font-serif font-bold flex items-center justify-center">G</div>
          <div>
            <div className="text-sm font-semibold">Gig Scout Admin</div>
            <div className="text-[10px] text-[#8C7F73]">Operations Console</div>
          </div>
        </div>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 text-[#8C7F73] cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                  isActive ? 'bg-[#29221C] text-[#F4EBD9] font-semibold' : 'text-[#9E9084] hover:text-[#F4EBD9] hover:bg-[#1E1915]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#C58940]' : 'text-[#84786E]'}`} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-[#241E19]">
        {session && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#1A1612] border border-[#2B241D]">
            <Avatar name={session.user.name} color={session.user.avatarColor} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate">{session.user.name}</div>
              <div className="text-[10px] text-[#8C7F73]">Administrator</div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 text-[#8C7F73] hover:text-red-300 cursor-pointer"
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
        <header className="h-14 px-4 sm:px-6 border-b border-[#26211C] bg-[#12100E] flex items-center gap-3 sticky top-0 z-20">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg bg-[#1F1915] border border-[#2B241D] cursor-pointer">
            <Menu className="w-4 h-4" />
          </button>
          <h1 className="text-sm font-semibold">Admin Control Panel</h1>
        </header>
        <main className="flex-1 p-4 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

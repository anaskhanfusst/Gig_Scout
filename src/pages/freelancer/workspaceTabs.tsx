import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const tabCls = (on: boolean) =>
  `px-3 py-2 text-xs font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
    on ? 'border-[#E07A5F] text-[#F4EBD9]' : 'border-transparent text-[#8C7F73] hover:text-[#F4EBD9]'
  }`;

export const BuildWorkspaceTabs: React.FC = () => {
  const { pathname } = useLocation();
  const mode = pathname.startsWith('/f/library') ? 'library' : pathname.startsWith('/f/projects') ? 'projects' : 'studio';
  const tabs = [
    { id: 'studio', to: '/f/studio', label: 'Studio & Templates' },
    { id: 'library', to: '/f/library', label: 'Template Library' },
    { id: 'projects', to: '/f/projects', label: 'Active Projects' },
  ];
  return (
    <div className="flex flex-wrap gap-1 border-b border-[#2B241D]">
      {tabs.map((t) => (
        <NavLink key={t.id} to={t.to} className={tabCls(mode === t.id)}>
          {t.label}
        </NavLink>
      ))}
    </div>
  );
};

export const MoneyWorkspaceTabs: React.FC = () => {
  const { pathname, search } = useLocation();
  const section = pathname.startsWith('/f/earnings')
    ? 'earnings'
    : new URLSearchParams(search).get('section') === 'clients'
      ? 'clients'
      : new URLSearchParams(search).get('section') === 'earnings'
        ? 'earnings'
        : 'invoices';
  const tabs = [
    { id: 'invoices', to: '/f/clients?section=invoices', label: 'Invoices & Billing' },
    { id: 'clients', to: '/f/clients?section=clients', label: 'Clients' },
    { id: 'earnings', to: '/f/clients?section=earnings', label: 'Earnings Breakdown' },
  ];
  return (
    <div className="flex flex-wrap gap-1 border-b border-[#2B241D]">
      {tabs.map((t) => (
        <NavLink key={t.id} to={t.to} className={tabCls(section === t.id)}>
          {t.label}
        </NavLink>
      ))}
    </div>
  );
};

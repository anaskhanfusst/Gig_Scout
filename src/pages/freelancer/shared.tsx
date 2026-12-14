import React from 'react';
import type { WebsiteStatus } from '../../services/mockDb.ts';
import type { OutreachChannel } from '../../types/index.ts';

export const SCOUT_RADIUS_KM = 10;
export const PAGE_SIZE = 10;

export const pageWrap = 'px-4 py-5 sm:px-6 lg:px-8 max-w-6xl';
export const fieldCls =
  'w-full bg-transparent border border-[#3A332C] px-2.5 py-1.5 text-[13px] text-[#F4EDE4] outline-none focus:border-[#E7D5C3]';
export const primaryBtn =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-[#F3EADF] text-[#16130F] cursor-pointer disabled:opacity-40 disabled:cursor-default';
export const quietBtn =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] border border-[#3A332C] text-[#E7DCCB] cursor-pointer disabled:opacity-40 disabled:cursor-default';

export const WEBSITE_LABEL: Record<WebsiteStatus, string> = {
  NONE: 'No website',
  OUTDATED: 'Outdated mobile site',
  BROKEN: 'Broken site',
  UNDER_CONSTRUCTION: 'Under construction',
  WORKING: 'Live website',
};

export function websiteLabel(status: WebsiteStatus | undefined): string {
  if (!status) return 'Unknown';
  return WEBSITE_LABEL[status];
}

export function isWeakSite(status: WebsiteStatus | undefined): boolean {
  return status === 'OUTDATED' || status === 'BROKEN' || status === 'UNDER_CONSTRUCTION';
}

export const CHANNEL_LABEL: Record<OutreachChannel, string> = {
  EMAIL: 'Email',
  WHATSAPP: 'WhatsApp',
  CALL: 'Phone',
};

export function ago(iso?: string): string {
  if (!iso) return '—';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (Number.isNaN(days)) return '—';
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export const Pager: React.FC<{ page: number; pages: number; onChange: (page: number) => void }> = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-3 py-2 border-t border-[#2C2622] text-[12px] text-[#A3988C]">
      <span>
        Page {page} of {pages}
      </span>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={quietBtn}>
          Previous
        </button>
        <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className={quietBtn}>
          Next
        </button>
      </div>
    </div>
  );
};

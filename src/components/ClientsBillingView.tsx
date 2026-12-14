import React, { useState } from 'react';
import { 
  Users, 
  Receipt, 
  Plus, 
  ExternalLink, 
  DollarSign, 
  Sparkles, 
  CheckCircle2, 
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { Business, Invoice, PlatformSettings } from '../types.ts';

interface ClientsBillingViewProps {
  businesses: Business[];
  invoices: Invoice[];
  settings: PlatformSettings;
  onOpenInvoice: (invoice: Invoice) => void;
  onCreateNewInvoice: (business: Business) => void;
  onViewSite: (business: Business) => void;
  part?: 'all' | 'clients' | 'invoices';
}

export const ClientsBillingView: React.FC<ClientsBillingViewProps> = ({
  businesses,
  invoices,
  settings,
  onOpenInvoice,
  onCreateNewInvoice,
  onViewSite,
  part = 'all',
}) => {
  const [invoicePage, setInvoicePage] = useState(1);
  const convertedClients = businesses.filter(b => b.status === 'CONVERTED');

  const totalRevenue = invoices
    .filter(i => i.status === 'PAID')
    .reduce((acc, curr) => acc + curr.total, 0);

  const pendingRevenue = invoices
    .filter(i => i.status !== 'PAID')
    .reduce((acc, curr) => acc + curr.total, 0);

  const currencySymbol = settings.defaultCurrency === 'PKR' ? 'PKR ' : '$';

  const invoicePages = Math.max(1, Math.ceil(invoices.length / 10));
  const invoiceSafe = Math.min(invoicePage, invoicePages);
  const invoiceSlice = invoices.slice((invoiceSafe - 1) * 10, invoiceSafe * 10);
  const showClients = part === 'all' || part === 'clients';
  const showInvoices = part === 'all' || part === 'invoices';

  return (
    <div className={part === 'all' ? 'p-8 space-y-8 max-w-6xl mx-auto' : 'space-y-8'}>
      {part === 'all' && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Clients & Billing</h2>
          <p className="text-xs text-[#9E9084] mt-1">
            Manage your paying clients, active service retainers, quotations, and official invoices.
          </p>
        </div>
      </div>
      )}

      {part === 'all' && (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5">
          <span className="text-xs font-mono text-[#8C7F73] uppercase tracking-wider">Collected Revenue</span>
          <div className="mt-2 text-2xl font-bold font-mono text-[#68D391]">
            {currencySymbol}{totalRevenue.toLocaleString()}
          </div>
          <p className="text-xs text-[#8C7F73] mt-1">Paid in full from converted clients</p>
        </div>

        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5">
          <span className="text-xs font-mono text-[#8C7F73] uppercase tracking-wider">Pending Invoices</span>
          <div className="mt-2 text-2xl font-bold font-mono text-[#E07A5F]">
            {currencySymbol}{pendingRevenue.toLocaleString()}
          </div>
          <p className="text-xs text-[#8C7F73] mt-1">Outstanding payments due</p>
        </div>

        <div className="bg-[#181512] border border-[#2B241D] rounded-xl p-5">
          <span className="text-xs font-mono text-[#8C7F73] uppercase tracking-wider">Active Retainers</span>
          <div className="mt-2 text-2xl font-bold font-mono text-[#F4EBD9]">
            {convertedClients.length}
          </div>
          <p className="text-xs text-[#8C7F73] mt-1">Managed hosting & SEO accounts</p>
        </div>
      </div>
      )}

      {showClients && (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-[#F4EBD9] flex items-center gap-2">
          <Users className="w-4 h-4 text-[#E07A5F]" />
          <span>Active Agency Clients ({convertedClients.length})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {convertedClients.map((client) => (
            <div
              key={client.id}
              className="p-5 rounded-xl bg-[#181512] border border-[#2B241D] hover:border-[#3D3328] transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-sm text-[#F4EBD9] font-serif">{client.name}</h4>
                  <p className="text-xs text-[#8C7F73]">{client.category} · {client.location}</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#183626] text-[#68D391] border border-[#22543D] font-bold uppercase">
                  Active Client
                </span>
              </div>

              {/* Service tags */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-[#8C7F73] uppercase">Retainer Services:</span>
                <div className="flex flex-wrap gap-1.5">
                  {client.clientProfile?.services.map((svc, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-[#221B16] border border-[#332A22] text-[#C4B5A5]">
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom links */}
              <div className="pt-3 border-t border-[#26211C] flex items-center justify-between text-xs">
                <div className="font-mono text-[#68D391] font-semibold">
                  {client.clientProfile?.currency} {client.clientProfile?.agreedPrice.toLocaleString()}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onViewSite(client)}
                    className="text-[#E07A5F] hover:underline flex items-center gap-1 font-mono text-[11px]"
                  >
                    <span>Domain</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onCreateNewInvoice(client)}
                    className="text-[#C4B5A5] hover:text-[#F4EBD9] font-medium"
                  >
                    New Invoice
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {showInvoices && (
      <div className="bg-[#181512] border border-[#2B241D] rounded-xl overflow-hidden space-y-0">
        <div className="p-5 border-b border-[#26211C] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F4EBD9] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#E07A5F]" />
            <span>Generated Invoices & Estimates</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14110E] text-[#8C7F73] font-mono text-[11px] uppercase tracking-wider border-b border-[#26211C]">
              <tr>
                <th className="py-3 px-5">Invoice #</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#241F1A]">
              {invoiceSlice.map((inv) => (
                <tr 
                  key={inv.id}
                  onClick={() => onOpenInvoice(inv)}
                  className="hover:bg-[#1E1915] transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5 font-mono font-bold text-[#E07A5F]">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#F4EBD9]">
                    {inv.clientName}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#8C7F73]">
                    {inv.date}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#F4EBD9]">
                    {inv.currency} {inv.total.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      inv.status === 'PAID'
                        ? 'bg-[#183626] text-[#68D391] border border-[#22543D]'
                        : 'bg-[#3D2817] text-[#E07A5F] border border-[#593922]'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenInvoice(inv);
                      }}
                      className="text-xs text-[#E07A5F] hover:underline font-semibold"
                    >
                      View & Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invoicePages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#26211C] text-xs text-[#8C7F73]">
            <span>Page {invoiceSafe} of {invoicePages}</span>
            <div className="flex gap-2">
              <button type="button" disabled={invoiceSafe <= 1} onClick={() => setInvoicePage((p) => Math.max(1, p - 1))} className="px-2 py-1 rounded border border-[#332A22] cursor-pointer disabled:opacity-40">Previous</button>
              <button type="button" disabled={invoiceSafe >= invoicePages} onClick={() => setInvoicePage((p) => p + 1)} className="px-2 py-1 rounded border border-[#332A22] cursor-pointer disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
      )}

      {showClients && (
      <div className="space-y-4 pt-4 border-t border-[#26211C]">
        <h3 className="text-sm font-semibold text-[#F4EBD9] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#D4A373]" />
          <span>Agency Add-on Services to Offer Clients</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#181512] border border-[#2B241D] space-y-2">
            <h4 className="font-semibold text-xs text-[#F4EBD9]">1. AI Receptionist Phone Service</h4>
            <p className="text-xs text-[#8C7F73] leading-relaxed">
              Provides client with a dedicated phone number that answers customer calls, takes reservations, and relays inquiries.
            </p>
            <span className="font-mono text-xs text-[#E07A5F] font-bold block pt-1">
              Suggested: PKR 15,000/mo ($60/mo)
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#181512] border border-[#2B241D] space-y-2">
            <h4 className="font-semibold text-xs text-[#F4EBD9]">2. 0% Commission Booking Engine</h4>
            <p className="text-xs text-[#8C7F73] leading-relaxed">
              Replaces Fresha/Treatwell commission platforms with an independent booking calendar on their domain.
            </p>
            <span className="font-mono text-xs text-[#E07A5F] font-bold block pt-1">
              Suggested: PKR 25,000 one-off ($99)
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[#181512] border border-[#2B241D] space-y-2">
            <h4 className="font-semibold text-xs text-[#F4EBD9]">3. Local Google Maps SEO & Review Booster</h4>
            <p className="text-xs text-[#8C7F73] leading-relaxed">
              Live Google review badges, schema markup, and automatic review invitation links sent via SMS.
            </p>
            <span className="font-mono text-xs text-[#E07A5F] font-bold block pt-1">
              Suggested: PKR 30,000 one-off ($120)
            </span>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

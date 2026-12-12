import type { Business, Invoice, PlatformSettings } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

export const crmService = {
  async convertToClient(biz: Business, agreedPrice: number, currency: 'PKR' | 'USD' | 'GBP'): Promise<Invoice> {
    return withDelay(() => {
      let created!: Invoice;
      updateDb((draft) => {
        const target = draft.businesses.find((b) => b.id === biz.id);
        if (!target) throw new Error('Lead not found.');
        const invoiceNumber = `INV-2026-${String(draft.invoices.length + 1).padStart(3, '0')}`;
        created = {
          id: uid('inv'),
          invoiceNumber,
          businessId: target.id,
          clientName: target.name,
          clientEmail: target.email || 'client@business.example',
          clientAddress: target.address,
          date: nowIso().split('T')[0],
          dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
          items: [
            { description: 'Bespoke Website Design & Build', quantity: 1, unitPrice: agreedPrice * 0.75, amount: agreedPrice * 0.75 },
            { description: 'Domain Setup, SSL & Hosting (1 Year)', quantity: 1, unitPrice: agreedPrice * 0.25, amount: agreedPrice * 0.25 },
          ],
          subtotal: agreedPrice,
          tax: 0,
          total: agreedPrice,
          currency,
          status: 'SENT',
          notes: 'Payment terms: 14 days from invoice date.',
        };
        draft.invoices.unshift(created);
        target.status = 'CONVERTED';
        target.clientProfile = {
          convertedAt: nowIso(),
          agreedPrice,
          currency,
          services: ['Bespoke Website', 'Hosting & Domain'],
          domain: `${target.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.com`,
          hosting: 'Gig Scout Edge (Mock)',
          paymentStatus: 'PENDING',
          invoices: [invoiceNumber],
        };
        target.updatedAt = nowIso();
      });
      return created;
    }, 300);
  },

  markInvoicePaid(invoiceId: string) {
    updateDb((draft) => {
      const inv = draft.invoices.find((i) => i.id === invoiceId);
      if (!inv) return;
      inv.status = 'PAID';
      const biz = draft.businesses.find((b) => b.id === inv.businessId);
      if (biz?.clientProfile) biz.clientProfile.paymentStatus = 'PAID';
    });
  },

  updateSettings(patch: Partial<PlatformSettings>) {
    updateDb((draft) => {
      draft.settings = { ...draft.settings, ...patch };
    });
  },

  getEarningsSummary(freelancerId: string) {
    const db = getDb();
    const myBizIds = new Set(
      db.businesses.filter((b) => (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === freelancerId).map((b) => b.id)
    );
    const invoices = db.invoices.filter((i) => myBizIds.has(i.businessId));
    const projects = db.projects.filter((p) => p.freelancerId === freelancerId);

    const externalPaid = invoices.filter((i) => i.status === 'PAID').reduce((s, i) => s + i.total, 0);
    const externalPending = invoices.filter((i) => i.status !== 'PAID').reduce((s, i) => s + i.total, 0);
    const marketPaid = projects
      .flatMap((p) => p.milestones)
      .filter((m) => m.status === 'APPROVED')
      .reduce((s, m) => s + m.amount, 0);
    const marketPending = projects
      .flatMap((p) => p.milestones)
      .filter((m) => m.status !== 'APPROVED')
      .reduce((s, m) => s + m.amount, 0);

    return {
      invoices,
      projects,
      externalPaid,
      externalPending,
      marketPaid,
      marketPending,
      totalPaid: externalPaid + marketPaid,
      totalPending: externalPending + marketPending,
    };
  },
};

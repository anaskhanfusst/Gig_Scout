import type { Invoice, OutreachChannel } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';
import { templateName } from '../data/demoTemplates.ts';
import type { ChatChannel, ChatMode, ChatSender, PortfolioPiece, ScoutChat } from './deskTypes.ts';
import { proposalService } from './marketplaceServices.ts';

function channelOf(ch: OutreachChannel | ChatChannel): ChatChannel {
  if (ch === 'CALL') return 'WHATSAPP';
  if (ch === 'EMAIL' || ch === 'WHATSAPP' || ch === 'PLATFORM') return ch;
  return 'EMAIL';
}

export const deskService = {
  approveTemplate(businessId: string, templateId: string) {
    updateDb((draft) => {
      const meta = draft.leadMeta[businessId];
      if (meta) {
        meta.templateId = templateId;
        meta.templateApproved = true;
      }
      const demo = draft.demos.find((d) => d.businessId === businessId);
      if (demo) {
        demo.templateId = templateId;
        demo.updatedAt = nowIso();
      }
      draft.chats.filter((c) => c.businessId === businessId).forEach((c) => {
        c.templateId = templateId;
      });
    });
  },

  syncOutreachChat(freelancerId: string, businessId: string, channel: OutreachChannel, body: string) {
    updateDb((draft) => {
      const biz = draft.businesses.find((b) => b.id === businessId);
      if (!biz) return;
      const demo = draft.demos.find((d) => d.businessId === businessId);
      const templateId = demo?.templateId || draft.leadMeta[businessId]?.templateId;
      let chat = draft.chats.find((c) => c.freelancerId === freelancerId && c.businessId === businessId);
      const note = `${channel === 'CALL' ? 'Call logged' : channel === 'WHATSAPP' ? 'WhatsApp sent' : 'Email sent'}.\n\n${body}`;
      if (!chat) {
        chat = {
          id: uid('chat'),
          freelancerId,
          channel: channelOf(channel),
          mode: 'AI',
          unread: false,
          title: biz.name,
          party: 'Owner',
          businessId,
          demoId: demo?.id,
          templateId,
          messages: [],
          updatedAt: nowIso(),
        };
        draft.chats.unshift(chat);
      }
      chat.channel = channelOf(channel);
      chat.templateId = templateId || chat.templateId;
      chat.demoId = demo?.id || chat.demoId;
      chat.mode = 'AI';
      chat.messages.push({ id: uid('cm'), sender: 'ai', text: note, createdAt: nowIso() });
      chat.updatedAt = nowIso();
    });
  },

  logOwnerOnChat(businessId: string, text: string, interested: boolean) {
    updateDb((draft) => {
      const chat = draft.chats.find((c) => c.businessId === businessId);
      if (!chat) return;
      chat.messages.push({ id: uid('cm'), sender: 'client', text, createdAt: nowIso() });
      chat.mode = interested ? 'ATTENTION' : 'AI';
      chat.unread = interested;
      chat.updatedAt = nowIso();
    });
  },

  async pitchCustomer(input: {
    freelancerId: string;
    freelancerName: string;
    requirementId: string;
    templateId: string;
  }): Promise<string> {
    return withDelay(() => {
      const db = getDb();
      const existing = db.chats.find((c) => c.freelancerId === input.freelancerId && c.requirementId === input.requirementId);
      if (existing) return existing.id;
      const req = db.requirements.find((r) => r.id === input.requirementId);
      if (!req) throw new Error('Brief not found.');
      const customer = db.customers.find((c) => c.id === req.customerId);
      const id = uid('chat');
      const text = `Assalam-o-Alaikum,\n\nI am ${input.freelancerName}. I can take “${req.title}” on the ${templateName(input.templateId)} template.\n\n${req.description}\n\nIf this is the right shape, I will send a preview before anything goes on a domain.\n\n${input.freelancerName}`;
      updateDb((draft) => {
        const chat: ScoutChat = {
          id,
          freelancerId: input.freelancerId,
          channel: 'PLATFORM',
          mode: 'AI',
          unread: false,
          title: req.title,
          party: customer?.companyName || 'Customer',
          customerId: req.customerId,
          requirementId: req.id,
          templateId: input.templateId,
          messages: [{ id: uid('cm'), sender: 'ai', text, createdAt: nowIso() }],
          updatedAt: nowIso(),
        };
        draft.chats.unshift(chat);
      });
      return id;
    }, 280);
  },

  setMode(chatId: string, mode: ChatMode) {
    updateDb((draft) => {
      const chat = draft.chats.find((c) => c.id === chatId);
      if (!chat) return;
      chat.mode = mode;
      chat.updatedAt = nowIso();
      if (mode === 'AI') {
        chat.messages.push({
          id: uid('cm'),
          sender: 'ai',
          text: 'Back on this thread. I will answer in your voice until you take it again.',
          createdAt: nowIso(),
        });
      }
    });
  },

  markRead(chatId: string) {
    const current = getDb().chats.find((c) => c.id === chatId);
    if (!current?.unread) return;
    updateDb((draft) => {
      const chat = draft.chats.find((c) => c.id === chatId);
      if (chat) chat.unread = false;
    });
  },

  sendMessage(chatId: string, sender: ChatSender, text: string) {
    const clean = text.trim();
    if (!clean) return;
    updateDb((draft) => {
      const chat = draft.chats.find((c) => c.id === chatId);
      if (!chat) return;
      chat.messages.push({ id: uid('cm'), sender, text: clean, createdAt: nowIso() });
      chat.updatedAt = nowIso();
      chat.unread = false;
      if (sender === 'freelancer') chat.mode = 'HUMAN';
    });
  },

  draftAiReply(chatId: string, freelancerName: string) {
    updateDb((draft) => {
      const chat = draft.chats.find((c) => c.id === chatId);
      if (!chat) return;
      const last = [...chat.messages].reverse().find((m) => m.sender === 'client');
      const clip = last ? last.text.replace(/\s+/g, ' ').slice(0, 140) : 'the last note';
      chat.messages.push({
        id: uid('cm'),
        sender: 'ai',
        text: `Thanks — I have “${clip}”. I will fold it into the current draft and send a preview link.\n\n${freelancerName}`,
        createdAt: nowIso(),
      });
      chat.mode = 'AI';
      chat.unread = false;
      chat.updatedAt = nowIso();
    });
  },

  async convertChatToProject(chatId: string, freelancerId: string, price: number): Promise<string> {
    const db = getDb();
    const chat = db.chats.find((c) => c.id === chatId);
    if (!chat) throw new Error('Chat not found.');
    if (chat.projectId) return chat.projectId;
    if (chat.requirementId) {
      const req = db.requirements.find((r) => r.id === chat.requirementId);
      if (!req) throw new Error('Brief not found.');
      let prop = db.proposals.find((p) => p.requirementId === req.id && p.freelancerId === freelancerId && p.status !== 'WITHDRAWN');
      if (!prop) {
        const fee = Math.max(10000, Math.round(price));
        const design = Math.round(fee * 0.3);
        const build = Math.round(fee * 0.5);
        prop = await proposalService.submit({
          requirementId: req.id,
          freelancerId,
          coverLetter: chat.messages.find((m) => m.sender === 'ai')?.text || `Taking ${req.title}.`,
          price: fee,
          timelineDays: 21,
          milestones: [
            { title: 'Structure and design', amount: design, dueInDays: 7 },
            { title: 'Build and content', amount: build, dueInDays: 16 },
            { title: 'Launch', amount: fee - design - build, dueInDays: 21 },
          ],
        });
      }
      const project =
        prop.status === 'ACCEPTED'
          ? getDb().projects.find((p) => p.proposalId === prop.id)
          : await proposalService.accept(prop.id);
      if (!project) throw new Error('Project was not created.');
      updateDb((draft) => {
        const row = draft.chats.find((c) => c.id === chatId);
        if (row) {
          row.projectId = project.id;
          row.updatedAt = nowIso();
        }
      });
      return project.id;
    }
    if (chat.businessId) {
      const { workService } = await import('./workService.ts');
      const projectId = await workService.openProjectFromLead(chat.businessId, freelancerId, price);
      updateDb((draft) => {
        const row = draft.chats.find((c) => c.id === chatId);
        if (row) {
          row.projectId = projectId;
          row.updatedAt = nowIso();
        }
      });
      return projectId;
    }
    throw new Error('Nothing on this thread to turn into a project.');
  },

  createInvoice(input: {
    freelancerId: string;
    clientName: string;
    clientEmail: string;
    clientAddress: string;
    description: string;
    total: number;
    businessId?: string;
    projectId?: string;
    chatId?: string;
  }): Invoice {
    let created!: Invoice;
    updateDb((draft) => {
      const n = draft.invoices.filter((i) => i.freelancerId === input.freelancerId).length + 1;
      created = {
        id: uid('inv'),
        invoiceNumber: `INV-2026-${String(20 + n).padStart(3, '0')}`,
        businessId: input.businessId || '',
        clientName: input.clientName,
        clientEmail: input.clientEmail || 'client@local.pk',
        clientAddress: input.clientAddress || 'Islamabad',
        date: nowIso().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        items: [{ description: input.description, quantity: 1, unitPrice: input.total, amount: input.total }],
        subtotal: input.total,
        tax: 0,
        total: input.total,
        currency: 'PKR',
        status: 'SENT',
        notes: 'Payable in 14 days.',
        freelancerId: input.freelancerId,
        projectId: input.projectId,
      };
      draft.invoices.unshift(created);
      if (input.chatId) {
        const chat = draft.chats.find((c) => c.id === input.chatId);
        if (chat) {
          chat.messages.push({
            id: uid('cm'),
            sender: 'ai',
            text: `Sent ${created.invoiceNumber} for PKR ${input.total.toLocaleString()} — ${input.description}.`,
            createdAt: nowIso(),
          });
          chat.updatedAt = nowIso();
        }
      }
    });
    return created;
  },

  markInvoicePaid(invoiceId: string) {
    updateDb((draft) => {
      const inv = draft.invoices.find((i) => i.id === invoiceId);
      if (inv) inv.status = 'PAID';
    });
  },

  addPortfolio(piece: Omit<PortfolioPiece, 'id' | 'publishedAt' | 'order'> & { order?: number }): PortfolioPiece {
    let created!: PortfolioPiece;
    updateDb((draft) => {
      const mine = draft.portfolio.filter((p) => p.freelancerId === piece.freelancerId);
      const order = piece.order ?? mine.length;
      created = { ...piece, id: uid('port'), order, publishedAt: nowIso() };
      draft.portfolio.push(created);
    });
    return created;
  },

  updatePortfolio(id: string, patch: Partial<PortfolioPiece>) {
    updateDb((draft) => {
      const row = draft.portfolio.find((p) => p.id === id);
      if (row) Object.assign(row, patch);
    });
  },

  movePortfolio(id: string, dir: -1 | 1) {
    updateDb((draft) => {
      const row = draft.portfolio.find((p) => p.id === id);
      if (!row) return;
      const siblings = draft.portfolio.filter((p) => p.freelancerId === row.freelancerId).sort((a, b) => a.order - b.order);
      const index = siblings.findIndex((p) => p.id === id);
      const swap = siblings[index + dir];
      if (!swap) return;
      const order = row.order;
      row.order = swap.order;
      swap.order = order;
    });
  },
};

export function billingTotals(freelancerId: string) {
  const rows = getDb().invoices.filter((i) => i.freelancerId === freelancerId);
  const sum = (status: Invoice['status']) => rows.filter((i) => i.status === status).reduce((s, i) => s + i.total, 0);
  return { paid: sum('PAID'), pending: sum('SENT'), overdue: sum('OVERDUE'), rows };
}

export function projectLabel(status: string, phase?: string): string {
  if (status === 'COMPLETED') return 'Completed';
  if (status === 'CANCELLED') return 'Cancelled';
  if (phase === 'IN_REVIEW') return 'In review';
  return 'In progress';
}

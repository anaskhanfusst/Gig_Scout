import type { ChatAttachment, OutreachPitch } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

export const outreachService = {
  async draftPitch(businessId: string, senderName: string, tone = 'friendly-warm'): Promise<OutreachPitch> {
    return withDelay(() => {
      const db = getDb();
      const b = db.businesses.find((x) => x.id === businessId);
      if (!b) throw new Error('Lead not found.');
      const demo = db.demos.find((d) => d.businessId === businessId && d.status === 'PUBLISHED') || db.demos.find((d) => d.businessId === businessId);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const rawUrl = demo
        ? `/demo/${demo.slug}`
        : b.website?.deployedUrl?.startsWith('/demo/')
        ? b.website.deployedUrl
        : b.website?.slug
        ? `/demo/${b.website.slug}`
        : undefined;
      const link = rawUrl ? `${origin}${rawUrl}` : '(Publish a demo first to attach a live link)';
      const subject = `A website concept for ${b.name}`;
      const body =
        b.country === 'PK'
          ? `Assalam-o-Alaikum,\n\nI came across ${b.name} in ${b.city} (${b.rating}★ from ${b.reviewCount} reviews) and noticed you don't have a dedicated website yet.\n\nI put together a quick ${tone} demo preview for you:\n${link}\n\nIf you like it, I can customize it and launch it on your own domain.\n\nBest regards,\n${senderName}`
          : `Hi,\n\nI saw ${b.name} on Google Maps (${b.rating}★ from ${b.reviewCount} reviews) and built a custom website concept for you:\n${link}\n\nIf you'd like to claim it or request changes, just reply here.\n\nWarm regards,\n${senderName}`;

      const pitch: OutreachPitch = { subject, body, previewUrl: demo ? `/demo/${demo.slug}` : undefined, status: 'DRAFT' };
      updateDb((draft) => {
        const biz = draft.businesses.find((x) => x.id === businessId);
        if (biz) biz.pitch = pitch;
      });
      return pitch;
    }, 350);
  },

  saveDraft(businessId: string, subject: string, body: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      b.pitch = {
        subject,
        body,
        previewUrl: b.pitch?.previewUrl,
        status: 'DRAFT', // editing always requires re-approval
      };
    });
  },

  approvePitch(businessId: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (b?.pitch) b.pitch.status = 'APPROVED';
    });
  },

  async sendPitch(businessId: string, subject?: string, body?: string): Promise<void> {
    return withDelay(() => {
      const db = getDb();
      const b = db.businesses.find((x) => x.id === businessId);
      if (!b) throw new Error('Lead not found.');
      if (b.pitch && b.pitch.status !== 'APPROVED' && b.pitch.status !== 'SENT') {
        throw new Error('Outreach must be approved before sending.');
      }
      updateDb((draft) => {
        const biz = draft.businesses.find((x) => x.id === businessId);
        if (!biz) return;
        const sentSubject = subject ?? biz.pitch?.subject ?? `Website concept for ${biz.name}`;
        const sentBody = body ?? biz.pitch?.body ?? '';
        biz.pitch = {
          subject: sentSubject,
          body: sentBody,
          previewUrl: biz.pitch?.previewUrl,
          status: 'SENT',
          sentAt: nowIso(),
        };
        biz.status = 'OUTREACH_SENT';
        biz.conversations = [
          ...(biz.conversations || []),
          { id: uid('conv'), sender: 'agency', text: `[Email sent] ${sentSubject}\n\n${sentBody}`, timestamp: nowIso() },
        ];
        biz.updatedAt = nowIso();
      });
    }, 300);
  },

  sendReply(businessId: string, text: string, attachments?: ChatAttachment[]) {
    if (!text.trim() && (!attachments || attachments.length === 0)) return;
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      b.needsAction = false;
      b.conversations = [
        ...(b.conversations || []),
        {
          id: uid('conv'),
          sender: 'agency',
          text: text.trim(),
          timestamp: nowIso(),
          attachments: attachments && attachments.length > 0 ? attachments : undefined,
        },
      ];
      b.updatedAt = nowIso();
    });
  },

  async sendDirectMessage(
    businessId: string,
    channel: 'WHATSAPP' | 'EMAIL',
    subject: string,
    body: string,
    sender: 'agency' | 'ai' = 'agency',
    freelancerId = 'fp-1'
  ): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const biz = draft.businesses.find((x) => x.id === businessId);
        if (!biz) throw new Error('Lead not found.');
        const cleanSubject = subject.trim() || `Website concept for ${biz.name}`;
        const cleanBody = body.trim();
        if (!cleanBody) throw new Error('Please enter a message first.');

        biz.pitch = {
          subject: cleanSubject,
          body: cleanBody,
          previewUrl: biz.website?.deployedUrl || biz.pitch?.previewUrl,
          status: 'SENT',
          sentAt: nowIso(),
        };

        if (
          biz.status === 'FOUND' ||
          biz.status === 'GATHERED' ||
          biz.status === 'BUILT' ||
          biz.status === 'DEPLOYED'
        ) {
          biz.status = 'OUTREACH_SENT';
        }

        const prefix = channel === 'WHATSAPP' ? '[WhatsApp]' : `[Email: ${cleanSubject}]`;
        biz.conversations = [
          ...(biz.conversations || []),
          {
            id: uid('conv'),
            sender,
            text: `${prefix}\n${cleanBody}`,
            timestamp: nowIso(),
          },
        ];
        biz.needsAction = false;
        biz.updatedAt = nowIso();
        if (draft.leadMeta[businessId]) {
          draft.leadMeta[businessId].saved = true;
        } else {
          draft.leadMeta[businessId] = {
            freelancerId,
            websiteStatus: biz.hasWebsite ? 'WORKING' : 'NONE',
            hasSocial: true,
            hasPhotos: true,
            saved: true,
            searchArea: biz.location,
          };
        }
      });
    }, 220);
  },

  async sendAiAutoReply(businessId: string, senderName: string, freelancerId = 'fp-1'): Promise<string> {
    return withDelay(() => {
      const db = getDb();
      const biz = db.businesses.find((x) => x.id === businessId);
      if (!biz) throw new Error('Lead not found.');
      const demo = db.demos.find((d) => d.businessId === businessId && d.status === 'PUBLISHED');
      const link = demo
        ? `${window.location.origin}/demo/${demo.slug}`
        : biz.website?.deployedUrl
        ? biz.website.deployedUrl.startsWith('http')
          ? biz.website.deployedUrl
          : `${window.location.origin}${biz.website.deployedUrl}`
        : '';

      const convs = biz.conversations || [];
      const lastOwnerMsg = [...convs].reverse().find((c) => c.sender === 'owner');
      let replyText = '';

      if (lastOwnerMsg) {
        const lower = lastOwnerMsg.text.toLowerCase();
        if (/price|cost|kitna|rate|budget|charge|how much/.test(lower)) {
          const price = biz.country === 'PK' ? 'PKR 35,000 – 55,000' : biz.country === 'UK' ? '£450 – £750' : '$550 – $850';
          replyText = `Thanks for asking! For ${biz.name}, the complete custom website (mobile-friendly design, Google Maps integration, WhatsApp ordering/booking button, and domain launch) is around ${price}, delivered in 5–7 days. Would you like me to reserve a quick 10-min call with ${senderName} to finalize the details?`;
        } else if (/change|edit|color|logo|menu|photo|update/.test(lower)) {
          replyText = `Absolutely! We can update any photos, menu/service items, colors, or booking links for ${biz.name} right away${link ? ` on ${link}` : ''}. Just share the changes you want and we'll push an updated preview within hours.`;
        } else {
          replyText = `Thank you for your reply! We'd love to customize this website for ${biz.name}${link ? ` (${link})` : ''} with your official photos, timings, and direct WhatsApp enquiries. Shall we hop on a quick call today or continue right here on WhatsApp?`;
        }
      } else {
        replyText = link
          ? `Hi ${biz.name} team! Just checking in — we built a live custom website preview for you here:\n${link}\n\nLet us know what you think! We can customize anything and launch it on your own domain within a few days.`
          : `Hi ${biz.name} team! I noticed your great ${biz.rating.toFixed(1)}★ rating on Google Maps and would love to share a quick custom website preview built specifically for ${biz.name}. Would you like me to send the link over?`;
      }

      updateDb((draft) => {
        const target = draft.businesses.find((x) => x.id === businessId);
        if (!target) return;
        target.conversations = [
          ...(target.conversations || []),
          {
            id: uid('conv'),
            sender: 'ai',
            text: `[WhatsApp]\n${replyText}`,
            timestamp: nowIso(),
          },
        ];
        if (target.status === 'FOUND' || target.status === 'GATHERED' || target.status === 'BUILT' || target.status === 'DEPLOYED') {
          target.status = 'OUTREACH_SENT';
        }
        target.needsAction = false;
        target.updatedAt = nowIso();
        if (draft.leadMeta[businessId]) {
          draft.leadMeta[businessId].saved = true;
        } else {
          draft.leadMeta[businessId] = {
            freelancerId,
            websiteStatus: target.hasWebsite ? 'WORKING' : 'NONE',
            hasSocial: true,
            hasPhotos: true,
            saved: true,
            searchArea: target.location,
          };
        }
      });

      return replyText;
    }, 550);
  },

  logClientReply(businessId: string, text: string) {
    const clean = text.trim();
    if (!clean) return;
    updateDb((draft) => {
      const biz = draft.businesses.find((x) => x.id === businessId);
      if (!biz) return;
      biz.conversations = [
        ...(biz.conversations || []),
        {
          id: uid('conv'),
          sender: 'owner',
          text: clean,
          timestamp: nowIso(),
        },
      ];
      if (biz.status !== 'CONVERTED') {
        biz.status = 'RESPONDED';
      }
      biz.lastRepliedAt = 'Just now';
      biz.needsAction = true;
      biz.updatedAt = nowIso();
      if (draft.leadMeta[businessId]) {
        draft.leadMeta[businessId].saved = true;
      }
    });
  },

  scheduleFollowUp(businessId: string, daysLater: number, subject: string, body: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      draft.followUps.unshift({
        id: uid('fu'),
        businessId,
        businessName: b.name,
        industry: b.category,
        location: b.location,
        siteUrl: b.website?.deployedUrl || '',
        touchNumber: (draft.followUps.filter((f) => f.businessId === businessId).length || 0) + 1,
        lastOutreachDaysAgo: daysLater,
        subject,
        body,
        status: 'READY',
      });
    });
  },

  followUpAction(followUpId: string, action: 'approve' | 'skip' | 'edit', updatedBody?: string) {
    updateDb((draft) => {
      const f = draft.followUps.find((x) => x.id === followUpId);
      if (!f) return;
      if (updatedBody !== undefined) f.body = updatedBody;
      if (action === 'approve') f.status = 'APPROVED';
      if (action === 'skip') f.status = 'SKIPPED';
    });
  },
};

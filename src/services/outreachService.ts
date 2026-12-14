import type { OutreachChannel, OutreachPitch } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

export const outreachService = {
  async draftPitch(businessId: string, senderName: string, tone = 'direct', channel: OutreachChannel = 'EMAIL'): Promise<OutreachPitch> {
    return withDelay(() => {
      const db = getDb();
      const b = db.businesses.find((x) => x.id === businessId);
      if (!b) throw new Error('Lead not found.');
      const demo = db.demos.find((d) => d.businessId === businessId && d.status === 'PUBLISHED');
      const link = demo ? `${window.location.origin}/demo/${demo.slug}` : '(Approve the demo first so this message can carry a link.)';
      const webLine =
        !b.hasWebsite
          ? `there is no website on the Google listing`
          : `the current site is not something you would send a customer`;
      const subject = `${b.name} — a page you can send people`;
      const greeting = channel === 'EMAIL' ? 'Assalam-o-Alaikum,' : 'Assalam-o-Alaikum —';
      const signoff = channel === 'CALL' ? `Call script for ${senderName}. Tone: ${tone}.` : senderName;
      const body =
        channel === 'CALL'
          ? `${greeting}\n\nCalling ${b.name} at ${b.phone}.\n\nOpen with the reviews (${b.rating}★, ${b.reviewCount}) and ${webLine}.\nOffer to text the demo: ${link}\nAsk if a domain launch this month is useful.\n\n${signoff}`
          : `${greeting}\n\nI was looking at ${b.name} in ${b.location} (${b.rating}★ from ${b.reviewCount} reviews) and ${webLine}.\n\nI put a short demo together so you can see it on a phone:\n${link}\n\nIf it is close, I can put it on your domain.\n\n${signoff}`;

      const pitch: OutreachPitch = {
        subject,
        body,
        previewUrl: demo ? `/demo/${demo.slug}` : undefined,
        status: 'DRAFT',
        channel,
      };
      updateDb((draft) => {
        const biz = draft.businesses.find((x) => x.id === businessId);
        if (biz) biz.pitch = pitch;
      });
      return pitch;
    }, 350);
  },

  saveDraft(businessId: string, subject: string, body: string, channel?: OutreachChannel) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      b.pitch = {
        subject,
        body,
        previewUrl: b.pitch?.previewUrl,
        channel: channel ?? b.pitch?.channel,
        status: 'DRAFT',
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
          channel: biz.pitch?.channel,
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

  sendReply(businessId: string, text: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      b.needsAction = false;
      b.conversations = [
        ...(b.conversations || []),
        { id: uid('conv'), sender: 'agency', text, timestamp: nowIso() },
      ];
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

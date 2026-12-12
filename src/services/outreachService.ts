import type { OutreachPitch } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

export const outreachService = {
  async draftPitch(businessId: string, senderName: string, tone = 'friendly-warm'): Promise<OutreachPitch> {
    return withDelay(() => {
      const db = getDb();
      const b = db.businesses.find((x) => x.id === businessId);
      if (!b) throw new Error('Lead not found.');
      const demo = db.demos.find((d) => d.businessId === businessId && d.status === 'PUBLISHED');
      const link = demo ? `${window.location.origin}/demo/${demo.slug}` : b.website?.deployedUrl || '(Publish a demo first to attach a live link)';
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

  sendReply(businessId: string, text: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (!b) return;
      b.needsAction = false;
      b.conversations = [
        ...(b.conversations || []),
        { id: uid('conv'), sender: 'agency', text, timestamp: nowIso() },
      ];
      b.updatedAt = nowIso();
    });
  },

  async sendDirectMessage(
    businessId: string,
    channel: 'WHATSAPP' | 'EMAIL',
    subject: string,
    body: string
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
            sender: 'agency',
            text: `${prefix}\n${cleanBody}`,
            timestamp: nowIso(),
          },
        ];
        biz.needsAction = false;
        biz.updatedAt = nowIso();
        if (draft.leadMeta[businessId]) {
          draft.leadMeta[businessId].saved = true;
        }
      });
    }, 220);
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

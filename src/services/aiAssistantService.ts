import type { AiChatBrief, AiChatThreadState, AiWebsiteBudgets, FreelancerProfile } from '../types/index.ts';
import { getDb, nowIso, uid, updateDb } from './mockDb.ts';

/**
 * Global Multi-Chat Autonomous AI Assistant Engine.
 *
 * Runs completely outside any UI component lifecycle so when a freelancer hands
 * over Chat #1, switches to Chat #2, hands over Chat #2, and opens Chat #3,
 * EVERY AI-enabled thread continues running independently in the background
 * with its own strictly isolated conversation history, requirements brief,
 * and freelancer profile + website budget rules.
 */

export const DEFAULT_AI_BUDGETS: AiWebsiteBudgets = {
  landingMin: 40000,
  landingMax: 75000,
  businessMin: 80000,
  businessMax: 160000,
  ecommerceMin: 160000,
  ecommerceMax: 350000,
  typicalDelivery: '5–14 days',
  customInstructions: '',
};

const activeReplyTimers = new Map<string, ReturnType<typeof setTimeout>>();
const activeSimTimers = new Map<string, ReturnType<typeof setTimeout>>();
const simStepCounter = new Map<string, number>();

function ensureThreadState(
  draftStates: Record<string, AiChatThreadState>,
  threadId: string,
  freelancerId: string
): AiChatThreadState {
  if (!draftStates[threadId]) {
    draftStates[threadId] = {
      threadId,
      freelancerId,
      enabled: false,
      introduced: false,
      status: 'IDLE',
      unreadAiUpdates: 0,
      collectedBrief: { features: [] },
    };
  }
  return draftStates[threadId];
}

function formatBudgetAmount(amount: number, currency: 'PKR' | 'USD' = 'PKR'): string {
  return currency === 'USD' ? `$${amount.toLocaleString()}` : `PKR ${amount.toLocaleString()}`;
}

function getEffectiveBudgets(fp: FreelancerProfile): AiWebsiteBudgets {
  return {
    ...DEFAULT_AI_BUDGETS,
    ...(fp.aiBudgets || {}),
  };
}

function extractBriefFromText(text: string, prev: AiChatBrief): { brief: AiChatBrief; wantsConfirmation: boolean } {
  const lower = text.toLowerCase();
  const next: AiChatBrief = {
    projectType: prev.projectType,
    features: [...prev.features],
    budgetMentioned: prev.budgetMentioned,
    timeline: prev.timeline,
  };

  if (/(e-?commerce|online store|shop|cart|checkout|products)/i.test(lower)) {
    next.projectType = 'E-Commerce / Online Store';
  } else if (/(booking|appointment|clinic|salon|dental|restaurant|menu|order)/i.test(lower)) {
    next.projectType = 'Business Website with Booking / Ordering';
  } else if (/(landing page|one page|single page|portfolio|brochure)/i.test(lower)) {
    next.projectType = 'Landing Page / Starter Site';
  } else if (/(custom|portal|dashboard|web app|multi-?page|redesign|website)/i.test(lower) && !next.projectType) {
    next.projectType = 'Custom Business Website';
  }

  const featureMatchers: Array<[RegExp, string]> = [
    [/whatsapp/i, 'WhatsApp Integration'],
    [/(book|appointment|calendar|schedul)/i, 'Online Booking'],
    [/(payment|stripe|jazzcash|easypaisa|card|checkout)/i, 'Online Payments'],
    [/(menu|catalog|product|inventory)/i, 'Menu / Product Catalog'],
    [/(seo|google|maps|rank)/i, 'Local SEO'],
    [/(admin|dashboard|cms|edit)/i, 'Admin / Content Panel'],
    [/(mobile|responsive)/i, 'Mobile-First Design'],
  ];
  for (const [rx, label] of featureMatchers) {
    if (rx.test(lower) && !next.features.includes(label)) {
      next.features.push(label);
    }
  }

  const budgetMatch = text.match(/(?:pkr|rs\.?|usd|\$|£)\s?\d[\d,]*(?:\s?(?:k|thousand))?|\d{2,3}\s?k\b/i);
  if (budgetMatch) {
    next.budgetMentioned = budgetMatch[0].trim();
  }

  const timeMatch = text.match(/(?:\d+\s?(?:days?|weeks?|months?)|this week|next week|urgent|asap|end of month)/i);
  if (timeMatch) {
    next.timeline = timeMatch[0].trim();
  }

  const wantsConfirmation =
    /(confirm|finalize|lock|deal done|start today|send invoice|book you|let'?s go ahead|agreed|final price|pakka)/i.test(
      lower
    );

  return { brief: next, wantsConfirmation };
}

function getThreadSnapshot(threadId: string) {
  const db = getDb();
  if (threadId.startsWith('cust:')) {
    const convId = threadId.slice(5);
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return null;
    const fp = db.freelancers.find((f) => f.id === conv.freelancerId);
    const fu = fp ? db.users.find((u) => u.id === fp.userId) : undefined;
    const cust = db.customers.find((c) => c.id === conv.customerId);
    const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
    const msgs = db.messages.filter((m) => m.conversationId === convId);
    return {
      kind: 'CUSTOMER' as const,
      id: convId,
      freelancerId: conv.freelancerId,
      freelancerUserId: fp?.userId || 'u-f1',
      freelancerName: fu?.name || 'Developer',
      freelancerProfile: fp,
      contactUserId: cu?.id || 'u-c1',
      contactName: cu?.name || cust?.companyName || 'Customer',
      subtitle: conv.subject || 'Project inquiry',
      messages: msgs.map((m) => ({
        mine: m.senderUserId === fp?.userId,
        sentByAi: Boolean(m.sentByAi),
        text: m.text,
        timestamp: m.createdAt,
      })),
    };
  }

  if (threadId.startsWith('lead:')) {
    const bizId = threadId.slice(5);
    const biz = db.businesses.find((b) => b.id === bizId);
    if (!biz) return null;
    const freelancerId = db.leadMeta[bizId]?.freelancerId || 'fp-1';
    const fp = db.freelancers.find((f) => f.id === freelancerId);
    const fu = fp ? db.users.find((u) => u.id === fp.userId) : undefined;
    const msgs = biz.conversations || [];
    return {
      kind: 'LEAD' as const,
      id: bizId,
      freelancerId,
      freelancerUserId: fp?.userId || 'u-f1',
      freelancerName: fu?.name || 'Developer',
      freelancerProfile: fp,
      contactUserId: bizId,
      contactName: biz.name,
      subtitle: `${biz.category} · ${biz.city}`,
      business: biz,
      messages: msgs.map((m) => ({
        mine: m.sender === 'agency' || m.sender === 'ai',
        sentByAi: m.sender === 'ai',
        text: m.text,
        timestamp: m.timestamp,
      })),
    };
  }

  return null;
}

function buildLocalProfileReply(params: {
  freelancerName: string;
  fp: FreelancerProfile;
  contactName: string;
  subtitle: string;
  lastClientText: string;
  introduced: boolean;
  brief: AiChatBrief;
  wantsConfirmation: boolean;
  demoSlug?: string;
}): string {
  const { freelancerName, fp, contactName, lastClientText, introduced, brief, wantsConfirmation, demoSlug } = params;
  const budgets = getEffectiveBudgets(fp);
  const cur = fp.currency || 'PKR';
  const lower = (lastClientText || '').toLowerCase();
  const isRomanUrdu =
    /\b(hai|hain|kya|kia|kitne|kitna|chahiye|chaia|kar|bana|bhai|salam|assalam|aap|ap|mujhe|mjhy|paisay|paise|rate|bata|btao|theek|thik)\b/i.test(
      lower
    );

  const introPrefix = !introduced
    ? isRomanUrdu
      ? `Assalam-o-Alaikum ${contactName}! Main ${freelancerName} ka AI Assistant baat kar raha hun (${freelancerName} abhi thore busy hain, is liye unki taraf se aapki madad kar raha hun).\n\n`
      : `Hi ${contactName}! I'm ${freelancerName}'s AI Assistant stepping in while ${freelancerName} is currently away.\n\n`
    : '';

  const landingRange = `${formatBudgetAmount(budgets.landingMin, cur)} – ${formatBudgetAmount(budgets.landingMax, cur)}`;
  const businessRange = `${formatBudgetAmount(budgets.businessMin, cur)} – ${formatBudgetAmount(budgets.businessMax, cur)}`;
  const ecomRange = `${formatBudgetAmount(budgets.ecommerceMin, cur)} – ${formatBudgetAmount(budgets.ecommerceMax, cur)}`;

  // 1. Client asks to finalize / confirm deal -> STRICT SAFE NON-CONFIRMATION GUARDRAIL
  if (wantsConfirmation) {
    const summaryBits = [
      brief.projectType ? `Type: ${brief.projectType}` : null,
      brief.features.length > 0 ? `Features: ${brief.features.join(', ')}` : null,
      brief.budgetMentioned ? `Budget noted: ${brief.budgetMentioned}` : null,
      brief.timeline ? `Timeline: ${brief.timeline}` : null,
    ].filter(Boolean);

    if (isRomanUrdu) {
      return (
        `${introPrefix}Bohot shukriya! Maine aapki saari requirements note kar li hain${summaryBits.length ? ` (${summaryBits.join(' · ')})` : ''}.\n\n` +
        `Kyunke main AI assistant hun, main final price ya deal directly confirm nahi kar sakta — ${freelancerName} khud aapki exact requirement review karke final quote aur timeline confirm karenge jaise hi wo free honge. Kya koi aur feature ya page hai jo aap add karwana chahte hain?`
      );
    }
    return (
      `${introPrefix}Thank you! I've logged all of your details for ${freelancerName}${summaryBits.length ? ` (${summaryBits.join(' · ')})` : ''}.\n\n` +
      `As an AI assistant, I don't lock in or confirm final deals directly so your project scope is priced accurately — ${freelancerName} will personally review your requirements and confirm the final quote and start date as soon as they're back. Is there anything else you'd like me to note for them?`
    );
  }

  // 2. Client asks about pricing / budget / cost
  if (/(price|cost|budget|charge|fee|how much|quote|rate|kitne|kitna|kharcha|pais|package)/i.test(lower)) {
    if (isRomanUrdu) {
      return (
        `${introPrefix}${freelancerName} ke profile ke mutabiq websites ke typical rough estimates yeh hotay hain:\n` +
        `• Landing / Starter Site: ${landingRange}\n` +
        `• Full Business Website: ${businessRange}\n` +
        `• E-Commerce / Custom Web App: ${ecomRange}\n` +
        `(Typical delivery: ${budgets.typicalDelivery})\n\n` +
        `Yeh sirf rough ranges hain — final quote ${freelancerName} khud aapki exact requirements dekh kar confirm karenge. Aap kis type ki website aur kon kon se features (jaise booking, menu, ya WhatsApp ordering) chahte hain?`
      );
    }
    return (
      `${introPrefix}Based on ${freelancerName}'s profile, here are their typical rough budget ranges (estimates only, not a final quote):\n` +
      `• Landing / Starter Site: ${landingRange}\n` +
      `• Multi-Page Business Website: ${businessRange}\n` +
      `• E-Commerce / Custom Web App: ${ecomRange}\n` +
      `Typical turnaround: ${budgets.typicalDelivery}.\n\n` +
      `Exact pricing depends on your full scope, so ${freelancerName} will personally review and confirm the final deal with you. Could you share the pages/features you need and your target timeline?`
    );
  }

  // 3. Client asks about skills, experience, or tech stack
  if (/(skill|tech|stack|experience|react|wordpress|shopify|who are you|about|qualification|years|background)/i.test(lower)) {
    const skillsStr = fp.skills.slice(0, 6).join(', ') || 'React, Tailwind CSS, Node.js';
    const expLine = `${fp.yearsExperience} years of experience (${fp.completedProjects}+ completed projects, based in ${fp.location})`;
    if (isRomanUrdu) {
      return (
        `${introPrefix}${freelancerName} ${fp.headline} hain with ${expLine}. Core skills: ${skillsStr}.\n\n` +
        `Aap apne project ki requirement aur target timeline share kar dein — main sab note karke ${freelancerName} ke liye ready kar dunga taake wo aapko best plan confirm kar sakein.`
      );
    }
    return (
      `${introPrefix}${freelancerName} is a ${fp.headline} with ${expLine}. Their core skills include ${skillsStr}${fp.qualifications.length ? ` (${fp.qualifications[0]})` : ''}.\n\n` +
      `Tell me a bit about what you're looking to build and any must-have features — I'll organize the brief so ${freelancerName} can review and confirm the exact scope with you.`
    );
  }

  // 4. Client asks for portfolio / past projects / samples / demo
  if (/(portfolio|sample|previous|past work|example|projects|show me|demo|work)/i.test(lower)) {
    const portfolioLines = fp.portfolio
      .slice(0, 2)
      .map((p) => `• ${p.title} — ${p.description}${p.demoSlug ? ` (/demo/${p.demoSlug})` : ''}`)
      .join('\n');
    const demoNote = demoSlug ? `\nYou can also inspect your tailored preview concept here: /demo/${demoSlug}` : '';
    return (
      `${introPrefix}Here are a few recent projects from ${freelancerName}'s portfolio:\n` +
      `${portfolioLines || `• ${fp.completedProjects}+ custom business websites built with ${fp.skills.slice(0, 3).join(', ')}`}${demoNote}\n\n` +
      `Which style or features fit your project best? Share your requirements and rough budget, and ${freelancerName} will personally confirm the final plan once available.`
    );
  }

  // 5. Client shared requirements / features / timeline, or general greeting/handoff
  const hasAnyBrief = Boolean(brief.projectType || brief.features.length > 0 || brief.timeline || brief.budgetMentioned);
  if (hasAnyBrief && lastClientText) {
    const captured: string[] = [];
    if (brief.projectType) captured.push(brief.projectType);
    if (brief.features.length > 0) captured.push(brief.features.join(', '));
    if (brief.timeline) captured.push(`timeline: ${brief.timeline}`);
    if (brief.budgetMentioned) captured.push(`budget: ${brief.budgetMentioned}`);

    const missingAsk = !brief.budgetMentioned
      ? `Do you have a rough budget range in mind (for reference, ${freelancerName}'s business sites usually start around ${businessRange})?`
      : !brief.timeline
      ? `When are you hoping to launch (${freelancerName}'s typical turnaround is ${budgets.typicalDelivery})?`
      : `Would you like ${freelancerName} to review this brief and send you the final confirmed quote & timeline once they're back?`;

    return (
      `${introPrefix}Got it — I've noted these details for ${freelancerName}: ${captured.join(' · ')}.\n\n` +
      `${missingAsk} (${freelancerName} will personally review and confirm the final deal with you.)`
    );
  }

  // Default warm handoff / first-turn welcome
  if (!lastClientText) {
    return (
      `${introPrefix}Feel free to ask me anything about ${freelancerName}'s skills (${fp.skills.slice(0, 4).join(', ')}), past projects, or typical website budget ranges (${landingRange} for landing pages, ${businessRange} for full business sites).\n\n` +
      `Please share your website requirements, needed features, and target timeline — I'll prepare the full brief so ${freelancerName} can personally confirm the final quote with you.`
    );
  }

  return (
    `${introPrefix}Thanks for your message! I'm helping gather your project details for ${freelancerName} (${fp.headline}, ${fp.yearsExperience} yrs exp).\n\n` +
    `Could you share what type of website you need, key features (like booking, menu/catalog, or WhatsApp integration), and your target timeline? I can share rough budget ranges from ${freelancerName}'s profile right away, and ${freelancerName} will personally confirm the final quote with you.`
  );
}

function appendAiMessageToDb(
  threadId: string,
  text: string,
  brief: AiChatBrief,
  markReady: boolean,
  isCurrentlyViewingThread?: boolean
) {
  const snap = getThreadSnapshot(threadId);
  if (!snap) return;

  updateDb((draft) => {
    const st = ensureThreadState(draft.aiChatStates, threadId, snap.freelancerId);
    if (!st.enabled) return; // Freelancer took over while AI was thinking — abort cleanly!

    if (snap.kind === 'CUSTOMER') {
      const conv = draft.conversations.find((c) => c.id === snap.id);
      if (conv) {
        draft.messages.push({
          id: uid('m'),
          conversationId: snap.id,
          senderUserId: snap.freelancerUserId,
          text,
          createdAt: nowIso(),
          readBy: [snap.freelancerUserId],
          sentByAi: true,
        });
        conv.updatedAt = nowIso();
      }
    } else {
      const biz = draft.businesses.find((b) => b.id === snap.id);
      if (biz) {
        biz.conversations = [
          ...(biz.conversations || []),
          { id: uid('conv'), sender: 'ai', text, timestamp: nowIso() },
        ];
        biz.updatedAt = nowIso();
      }
    }

    st.introduced = true;
    st.collectedBrief = brief;
    st.status = markReady ? 'READY_FOR_CONFIRMATION' : 'ACTIVE';
    st.lastActivityAt = nowIso();
    if (!isCurrentlyViewingThread) {
      st.unreadAiUpdates = (st.unreadAiUpdates || 0) + 1;
    }
  });
}

let activeVisibleThreadId: string | null = null;

async function generateAndPostAiReply(threadId: string) {
  const snap = getThreadSnapshot(threadId);
  if (!snap || !snap.freelancerProfile) return;

  const db = getDb();
  const currentState = db.aiChatStates[threadId];
  if (!currentState?.enabled) return;

  const lastClientMsg = [...snap.messages].reverse().find((m) => !m.mine);
  const lastClientText = lastClientMsg?.text || '';

  const { brief, wantsConfirmation } = extractBriefFromText(lastClientText, currentState.collectedBrief);
  const fp = snap.freelancerProfile;
  const budgets = getEffectiveBudgets(fp);

  let replyText: string | null = null;

  // Try real Gemini backend first if running in browser
  if (typeof fetch !== 'undefined') {
    try {
      const res = await fetch('/api/ai/assistant-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freelancer: {
            name: snap.freelancerName,
            headline: fp.headline,
            bio: fp.bio,
            skills: fp.skills,
            yearsExperience: fp.yearsExperience,
            completedProjects: fp.completedProjects,
            hourlyRate: fp.hourlyRate,
            currency: fp.currency,
            availability: fp.availability,
            location: fp.location,
            portfolio: fp.portfolio,
            aiBudgets: budgets,
          },
          thread: {
            kind: snap.kind,
            contactName: snap.contactName,
            subtitle: snap.subtitle,
            messages: snap.messages.slice(-8),
          },
          introduced: currentState.introduced,
          collectedBrief: brief,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) replyText = String(data.reply).trim();
      }
    } catch {
      // Offline / fallback seamlessly
    }
  }

  if (!replyText) {
    replyText = buildLocalProfileReply({
      freelancerName: snap.freelancerName,
      fp,
      contactName: snap.contactName,
      subtitle: snap.subtitle,
      lastClientText,
      introduced: currentState.introduced,
      brief,
      wantsConfirmation,
      demoSlug: snap.kind === 'LEAD' ? snap.business?.website?.slug : undefined,
    });
  }

  const isViewing = activeVisibleThreadId === threadId;
  const enoughDetails =
    wantsConfirmation ||
    Boolean(brief.projectType && brief.features.length > 0 && (brief.budgetMentioned || brief.timeline));
  appendAiMessageToDb(threadId, replyText, brief, enoughDetails, isViewing);
}

function scheduleAiReply(threadId: string, delayMs = 1500) {
  const existing = activeReplyTimers.get(threadId);
  if (existing) clearTimeout(existing);

  const snap = getThreadSnapshot(threadId);
  if (!snap) return;

  updateDb((draft) => {
    const st = ensureThreadState(draft.aiChatStates, threadId, snap.freelancerId);
    if (!st.enabled) return;
    st.status = 'THINKING';
  });

  const timer = setTimeout(() => {
    activeReplyTimers.delete(threadId);
    void generateAndPostAiReply(threadId);
  }, delayMs);
  activeReplyTimers.set(threadId, timer);
}

function getNextSimulatedClientMessage(threadId: string): string {
  const snap = getThreadSnapshot(threadId);
  const step = simStepCounter.get(threadId) || 0;
  simStepCounter.set(threadId, step + 1);

  const name = snap?.contactName || 'our business';
  const subject = snap?.subtitle || 'our website';
  const script = [
    `Hi! What skills and past projects does ${snap?.freelancerName || 'the developer'} have? And roughly what budget range do you charge for a business website for ${name}?`,
    `Thanks! We need a modern mobile-first business website for ${name} (${subject}) with online booking and WhatsApp integration. Our rough budget is around PKR 95,000 and we'd love to launch in 2 weeks.`,
    `Everything sounds great — can we confirm the deal and lock this price in today?`,
  ];
  return script[step % script.length];
}

export const aiAssistantService = {
  /** Called by ConversationsWorkspace to tell the engine which chat is currently open on screen. */
  setVisibleThread(threadId: string | null) {
    activeVisibleThreadId = threadId;
    if (!threadId) return;
    const st = getDb().aiChatStates[threadId];
    if (st && st.unreadAiUpdates > 0) {
      updateDb((draft) => {
        if (draft.aiChatStates[threadId]) {
          draft.aiChatStates[threadId].unreadAiUpdates = 0;
        }
      });
    }
  },

  getThreadState(threadId: string): AiChatThreadState | undefined {
    return getDb().aiChatStates[threadId];
  },

  /** Hand over a specific conversation to the AI assistant (independent of other chats). */
  enableAiForThread(threadId: string, freelancerId: string) {
    const snap = getThreadSnapshot(threadId);
    if (!snap) return;

    updateDb((draft) => {
      const st = ensureThreadState(draft.aiChatStates, threadId, freelancerId);
      st.enabled = true;
      st.status = 'ACTIVE';
      st.lastActivityAt = nowIso();
    });

    const lastMsg = snap.messages[snap.messages.length - 1];
    const lastWasFromClient = Boolean(lastMsg && !lastMsg.mine);
    const notYetIntroduced = !getDb().aiChatStates[threadId]?.introduced;

    // Immediately respond if client is waiting OR introduce AI handoff cleanly
    if (lastWasFromClient || notYetIntroduced) {
      scheduleAiReply(threadId, 1300);
    }

    // Schedule ONE realistic background client follow-up (~7s later) so if the freelancer
    // switches to Chat #2 or Chat #3, they immediately see AI autonomously handling Chat #1
    // in the background with its own context!
    const prevSim = activeSimTimers.get(threadId);
    if (prevSim) clearTimeout(prevSim);
    const simTimer = setTimeout(() => {
      activeSimTimers.delete(threadId);
      const latestState = getDb().aiChatStates[threadId];
      if (!latestState?.enabled) return;
      this.simulateIncomingClientMessage(threadId);
    }, 7500);
    activeSimTimers.set(threadId, simTimer);
  },

  /** Freelancer takes back manual control of THIS chat only (other AI chats keep running!). */
  disableAiForThread(threadId: string) {
    const rTimer = activeReplyTimers.get(threadId);
    if (rTimer) {
      clearTimeout(rTimer);
      activeReplyTimers.delete(threadId);
    }
    const sTimer = activeSimTimers.get(threadId);
    if (sTimer) {
      clearTimeout(sTimer);
      activeSimTimers.delete(threadId);
    }
    const existing = getDb().aiChatStates[threadId];
    if (!existing) return;
    updateDb((draft) => {
      if (draft.aiChatStates[threadId]) {
        draft.aiChatStates[threadId].enabled = false;
        draft.aiChatStates[threadId].status = 'IDLE';
      }
    });
  },

  /** Auto-takeover whenever the freelancer personally sends a message in a thread. */
  onHumanFreelancerMessage(threadId: string) {
    const st = getDb().aiChatStates[threadId];
    if (st?.enabled) {
      this.disableAiForThread(threadId);
    }
  },

  /**
   * Called automatically when a real customer sends a message from Customer Portal
   * OR when a simulated client message arrives. If AI is enabled for this thread,
   * AI replies autonomously in the background!
   */
  onIncomingClientMessage(threadId: string) {
    const st = getDb().aiChatStates[threadId];
    if (!st?.enabled) return;
    scheduleAiReply(threadId, 1600);
  },

  /** Injects a realistic client message on a thread (useful to test multi-chat background AI). */
  simulateIncomingClientMessage(threadId: string, customText?: string) {
    const snap = getThreadSnapshot(threadId);
    if (!snap) return;
    const text = customText?.trim() || getNextSimulatedClientMessage(threadId);

    updateDb((draft) => {
      if (snap.kind === 'CUSTOMER') {
        const conv = draft.conversations.find((c) => c.id === snap.id);
        if (conv) {
          draft.messages.push({
            id: uid('m'),
            conversationId: snap.id,
            senderUserId: snap.contactUserId,
            text,
            createdAt: nowIso(),
            readBy: [snap.contactUserId],
          });
          conv.updatedAt = nowIso();
        }
      } else {
        const biz = draft.businesses.find((b) => b.id === snap.id);
        if (biz) {
          biz.conversations = [
            ...(biz.conversations || []),
            { id: uid('conv'), sender: 'owner', text, timestamp: nowIso() },
          ];
          biz.status = 'RESPONDED';
          biz.updatedAt = nowIso();
        }
      }
    });

    this.onIncomingClientMessage(threadId);
  },
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Building2,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Film,
  Globe,
  Hand,
  Image as ImageIcon,
  Link2,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldCheck,
  SkipForward,
  SlidersHorizontal,
  User as UserIcon,
  X,
  Zap,
} from 'lucide-react';
import { Avatar } from './ui/index.tsx';
import type { Business, ChatAttachment, FollowUpItem } from '../types.ts';
import type { AiChatThreadState, Conversation, Message } from '../types/index.ts';

export interface CustomerChatThread {
  conversation: Conversation;
  customerName: string;
  customerEmail?: string;
  avatarColor?: string;
  messages: Message[];
}

export interface ShareableWorkItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  thumbnailUrl?: string;
  source: 'Portfolio' | 'Demo' | 'Template';
}

interface UnifiedThread {
  id: string;
  kind: 'CUSTOMER' | 'LEAD';
  name: string;
  subtitle: string;
  badgeLabel: string;
  badgeTone: 'accent' | 'success' | 'info' | 'neutral';
  avatarColor?: string;
  lastMessageText: string;
  lastTimestamp: string;
  sortTime: number;
  messageCount: number;
  customerThread?: CustomerChatThread;
  business?: Business;
}

interface ConversationsWorkspaceProps {
  currentUserId: string;
  currentUserName: string;
  freelancerId: string;
  businesses: Business[];
  customerThreads: CustomerChatThread[];
  followUps: FollowUpItem[];
  aiChatStates: Record<string, AiChatThreadState>;
  shareableWork: ShareableWorkItem[];
  onSendLeadReply: (businessId: string, text: string, attachments?: ChatAttachment[]) => void;
  onSendCustomerMessage: (conversationId: string, text: string, attachments?: ChatAttachment[]) => void;
  onToggleAiForThread: (threadId: string, enable: boolean) => void;
  onSimulateClientReply: (threadId: string) => void;
  onVisibleThreadChange: (threadId: string | null) => void;
  onFollowUpAction: (followUpId: string, action: 'approve' | 'skip' | 'edit', updatedBody?: string) => void;
  onViewLeadDemo: (business: Business) => void;
  onOpenLeadDetails: (business: Business) => void;
  onOpenProfileAiSettings?: () => void;
}

function formatShortTime(ts?: string): string {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return ts;
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function toSortTime(ts?: string): number {
  if (!ts) return 0;
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function renderMessageWithLinks(text: string, isMine: boolean) {
  const parts = text.split(/(https?:\/\/[^\s)]+|\/demo\/[a-z0-9-]+)/gi);
  return parts.map((part, i) => {
    if (/^(https?:\/\/[^\s)]+|\/demo\/[a-z0-9-]+)$/i.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noreferrer"
          className={`underline font-medium break-all ${isMine ? 'text-white/95 hover:text-white' : 'text-[var(--gs-accent)] hover:opacity-80'}`}
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const ConversationsWorkspace: React.FC<ConversationsWorkspaceProps> = ({
  currentUserId,
  currentUserName,
  businesses,
  customerThreads,
  followUps,
  aiChatStates,
  shareableWork,
  onSendLeadReply,
  onSendCustomerMessage,
  onToggleAiForThread,
  onSimulateClientReply,
  onVisibleThreadChange,
  onFollowUpAction,
  onViewLeadDemo,
  onOpenLeadDetails,
  onOpenProfileAiSettings,
}) => {
  const [section, setSection] = useState<'chats' | 'followups'>('chats');
  const [filterKind, setFilterKind] = useState<'ALL' | 'LEAD' | 'CUSTOMER' | 'AI'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const [stagedAttachments, setStagedAttachments] = useState<ChatAttachment[]>([]);

  // "+" Attachment Popover state
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [attachPanel, setAttachPanel] = useState<'menu' | 'demos' | 'link'>('menu');
  const [demoSearch, setDemoSearch] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const [editingFollowUpId, setEditingFollowUpId] = useState<string | null>(null);
  const [followUpDraft, setFollowUpDraft] = useState('');

  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
  const attachContainerRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);

  // Close attachment popover when clicking outside
  useEffect(() => {
    if (!attachMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (attachContainerRef.current && !attachContainerRef.current.contains(e.target as Node)) {
        setAttachMenuOpen(false);
        setAttachPanel('menu');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [attachMenuOpen]);

  const threads = useMemo<UnifiedThread[]>(() => {
    const list: UnifiedThread[] = [];

    for (const ct of customerThreads) {
      const last = ct.messages[ct.messages.length - 1];
      const ts = last?.createdAt || ct.conversation.updatedAt;
      const lastPreview =
        last?.text ||
        (last?.attachments?.length ? `Shared ${last.attachments[0].title}` : 'No messages yet — say hello.');
      list.push({
        id: `cust:${ct.conversation.id}`,
        kind: 'CUSTOMER',
        name: ct.customerName,
        subtitle: ct.conversation.subject || 'Marketplace conversation',
        badgeLabel: 'Customer',
        badgeTone: 'info',
        avatarColor: ct.avatarColor || '#C2593F',
        lastMessageText: lastPreview,
        lastTimestamp: ts,
        sortTime: toSortTime(ts),
        messageCount: ct.messages.length,
        customerThread: ct,
      });
    }

    for (const b of businesses) {
      const convs = b.conversations || [];
      const hasChat =
        convs.length > 0 ||
        b.status === 'RESPONDED' ||
        b.status === 'OUTREACH_SENT' ||
        b.status === 'CONVERTED';
      if (!hasChat) continue;

      const last = convs[convs.length - 1];
      const ts = last?.timestamp || b.updatedAt;
      const isResponded = b.status === 'RESPONDED' || convs.some((m) => m.sender === 'owner');
      const lastPreview =
        last?.text ||
        (last?.attachments?.length ? `Shared ${last.attachments[0].title}` : b.pitch?.subject || 'Outreach started');
      list.push({
        id: `lead:${b.id}`,
        kind: 'LEAD',
        name: b.name,
        subtitle: `${b.category} · ${b.city}`,
        badgeLabel: b.status === 'CONVERTED' ? 'Client' : isResponded ? 'Replied' : 'Pitched',
        badgeTone: b.status === 'CONVERTED' ? 'success' : isResponded ? 'accent' : 'neutral',
        avatarColor: '#B24115',
        lastMessageText: lastPreview,
        lastTimestamp: ts,
        sortTime: toSortTime(ts),
        messageCount: convs.length,
        business: b,
      });
    }

    return list.sort((a, b) => b.sortTime - a.sortTime);
  }, [businesses, customerThreads]);

  const activeAiCount = useMemo(
    () => threads.filter((t) => aiChatStates[t.id]?.enabled).length,
    [threads, aiChatStates]
  );

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (filterKind === 'AI') {
        if (!aiChatStates[t.id]?.enabled) return false;
      } else if (filterKind !== 'ALL' && t.kind !== filterKind) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !t.name.toLowerCase().includes(q) &&
          !t.subtitle.toLowerCase().includes(q) &&
          !t.lastMessageText.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [threads, filterKind, search, aiChatStates]);

  const activeThread = useMemo(() => {
    if (selectedId) {
      const found = threads.find((t) => t.id === selectedId);
      if (found) return found;
    }
    return filteredThreads[0] || threads[0] || null;
  }, [selectedId, threads, filteredThreads]);

  const activeAiState = activeThread ? aiChatStates[activeThread.id] : undefined;
  const isAiEnabled = Boolean(activeAiState?.enabled);
  const isAiThinking = activeAiState?.status === 'THINKING';

  useEffect(() => {
    onVisibleThreadChange(section === 'chats' ? activeThread?.id || null : null);
    return () => onVisibleThreadChange(null);
  }, [activeThread?.id, section, onVisibleThreadChange]);

  const activeMessages = useMemo(() => {
    if (!activeThread) return [];
    if (activeThread.kind === 'CUSTOMER' && activeThread.customerThread) {
      return activeThread.customerThread.messages.map((m) => {
        const mine = m.senderUserId === currentUserId;
        return {
          id: m.id,
          mine,
          senderLabel: m.sentByAi ? `${currentUserName}'s AI Assistant` : mine ? currentUserName : activeThread.name,
          isAi: Boolean(m.sentByAi),
          text: m.text,
          attachments: m.attachments || [],
          timestamp: m.createdAt,
        };
      });
    }
    if (activeThread.kind === 'LEAD' && activeThread.business) {
      return (activeThread.business.conversations || []).map((m, idx) => {
        const mine = m.sender === 'agency' || m.sender === 'ai';
        return {
          id: m.id || `msg-${idx}`,
          mine,
          senderLabel:
            m.sender === 'ai'
              ? `${currentUserName}'s AI Assistant`
              : mine
              ? currentUserName
              : activeThread.business!.name,
          isAi: m.sender === 'ai',
          text: m.text,
          attachments: m.attachments || [],
          timestamp: m.timestamp,
        };
      });
    }
    return [];
  }, [activeThread, currentUserId, currentUserName]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.id, activeMessages.length, isAiThinking]);

  const filteredShareableWork = useMemo(() => {
    if (!demoSearch.trim()) return shareableWork;
    const q = demoSearch.toLowerCase();
    return shareableWork.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
    );
  }, [shareableWork, demoSearch]);

  const readyFollowUps = followUps.filter((f) => f.status === 'READY');

  const handleSelectThread = (threadId: string) => {
    setSelectedId(threadId);
    setMobileShowChat(true);
    setDraft('');
    setStagedAttachments([]);
    setAttachMenuOpen(false);
    setAttachPanel('menu');
  };

  const handleAttachWorkItem = (item: ShareableWorkItem) => {
    const att: ChatAttachment = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'DEMO',
      title: item.title,
      subtitle: `${item.source} · ${item.subtitle}`,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
    };
    setStagedAttachments((prev) => [...prev, att]);
    setAttachMenuOpen(false);
    setAttachPanel('menu');
  };

  const handleAddCustomLink = (e: React.FormEvent) => {
    e.preventDefault();
    const url = normalizeUrl(linkUrl);
    if (!url) return;
    const att: ChatAttachment = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'LINK',
      title: linkTitle.trim() || url.replace(/^https?:\/\//i, ''),
      subtitle: url,
      url,
    };
    setStagedAttachments((prev) => [...prev, att]);
    setLinkTitle('');
    setLinkUrl('');
    setAttachMenuOpen(false);
    setAttachPanel('menu');
  };

  const handleFileUpload = (files: FileList | null, preferredKind?: 'IMAGE' | 'MEDIA') => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const isImage = file.type.startsWith('image/') || preferredKind === 'IMAGE';
      const isVideo = file.type.startsWith('video/');
      const sizeStr = formatFileSize(file.size);

      if (isImage && file.size <= 3 * 1024 * 1024) {
        // Persist small images as Data URL so they survive tab switch/reload
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : URL.createObjectURL(file);
          setStagedAttachments((prev) => [
            ...prev,
            {
              id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              kind: 'IMAGE',
              title: file.name,
              url: dataUrl,
              thumbnailUrl: dataUrl,
              fileSize: sizeStr,
            },
          ]);
        };
        reader.readAsDataURL(file);
      } else {
        const objUrl = URL.createObjectURL(file);
        setStagedAttachments((prev) => [
          ...prev,
          {
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: isImage ? 'IMAGE' : isVideo ? 'VIDEO' : 'FILE',
            title: file.name,
            url: objUrl,
            thumbnailUrl: isImage ? objUrl : undefined,
            fileSize: sizeStr,
          },
        ]);
      }
    });
    setAttachMenuOpen(false);
    setAttachPanel('menu');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if ((!text && stagedAttachments.length === 0) || !activeThread) return;

    const toSend = stagedAttachments.length > 0 ? stagedAttachments : undefined;
    if (activeThread.kind === 'CUSTOMER' && activeThread.customerThread) {
      onSendCustomerMessage(activeThread.customerThread.conversation.id, text, toSend);
    } else if (activeThread.kind === 'LEAD' && activeThread.business) {
      onSendLeadReply(activeThread.business.id, text, toSend);
    }
    setDraft('');
    setStagedAttachments([]);
  };

  const collectedBrief = activeAiState?.collectedBrief;
  const hasCollectedBrief = Boolean(
    collectedBrief &&
      (collectedBrief.projectType ||
        collectedBrief.features.length > 0 ||
        collectedBrief.budgetMentioned ||
        collectedBrief.timeline)
  );

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4">
      {/* Header Row — Matches Customer Conversations styling + Live AI Background Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-serif font-bold text-[var(--gs-text-heading)]">Conversations</h1>
            {activeAiCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {activeAiCount} AI {activeAiCount === 1 ? 'Chat' : 'Chats'} Running in Background
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--gs-text-muted)] mt-0.5">
            Chat personally, share your demos/portfolio/media via +, or hand over any thread to your AI Assistant.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenProfileAiSettings && (
            <button
              type="button"
              onClick={onOpenProfileAiSettings}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl gs-surface border border-[var(--gs-border)] text-xs font-medium text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)] hover:border-[var(--gs-accent)] cursor-pointer"
              title="Configure website budget ranges & AI profile knowledge"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--gs-accent)]" />
              <span>AI Budgets</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 p-1 rounded-xl gs-surface border border-[var(--gs-border)]">
            <button
              type="button"
              onClick={() => setSection('chats')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                section === 'chats'
                  ? 'bg-[var(--gs-accent)] text-white'
                  : 'text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chats</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  section === 'chats' ? 'bg-white/20 text-white' : 'gs-surface-inner text-[var(--gs-text-secondary)]'
                }`}
              >
                {threads.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSection('followups')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                section === 'followups'
                  ? 'bg-[var(--gs-accent)] text-white'
                  : 'text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Follow-ups</span>
              {readyFollowUps.length > 0 && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    section === 'followups' ? 'bg-white/20 text-white' : 'gs-surface-inner text-[var(--gs-text-secondary)]'
                  }`}
                >
                  {readyFollowUps.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN SPLIT-PANE CONVERSATIONS LAYOUT */}
      {section === 'chats' && (
        <>
          {threads.length === 0 ? (
            <div className="gs-surface rounded-2xl p-12 text-center space-y-2">
              <MessageSquare className="w-7 h-7 text-[var(--gs-accent)] mx-auto opacity-80" />
              <div className="text-sm font-semibold text-[var(--gs-text-heading)]">No conversations yet</div>
              <p className="text-xs text-[var(--gs-text-muted)] max-w-md mx-auto">
                Pitch a business from Find Businesses or My Leads, or message a customer from Requests — all active chats will appear here.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-[300px_1fr] gs-surface rounded-2xl overflow-hidden h-[calc(100vh-225px)] min-h-[500px] max-h-[780px]">
              {/* LEFT SIDEBAR: CONTACT / THREAD LIST */}
              <div
                className={`${
                  mobileShowChat ? 'hidden md:flex' : 'flex'
                } flex-col border-r border-[var(--gs-divider)] min-h-0`}
              >
                {/* Search + Filter Pills */}
                <div className="p-3 border-b border-[var(--gs-divider)] space-y-2 shrink-0">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[var(--gs-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search people or businesses..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] placeholder:text-[var(--gs-text-muted)] focus:outline-none focus:border-[var(--gs-accent)]"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {([
                      { id: 'ALL', label: `All (${threads.length})` },
                      { id: 'LEAD', label: `Leads` },
                      { id: 'CUSTOMER', label: `Clients` },
                      { id: 'AI', label: `AI (${activeAiCount})` },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilterKind(tab.id)}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer truncate ${
                          filterKind === tab.id
                            ? 'bg-[var(--gs-accent)] text-white'
                            : 'gs-surface-inner text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable Names List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {filteredThreads.length === 0 ? (
                    <div className="py-10 px-4 text-center text-xs text-[var(--gs-text-muted)]">
                      No matching conversations.
                    </div>
                  ) : (
                    filteredThreads.map((t) => {
                      const isActive = activeThread?.id === t.id;
                      const st = aiChatStates[t.id];
                      const threadAiOn = Boolean(st?.enabled);
                      const threadThinking = st?.status === 'THINKING';
                      const threadReady = st?.status === 'READY_FOR_CONFIRMATION';
                      const unreadAi = st?.unreadAiUpdates || 0;

                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectThread(t.id)}
                          className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer flex items-start gap-2.5 border ${
                            isActive
                              ? 'gs-surface-inner border-[var(--gs-accent)]/50 shadow-xs'
                              : 'border-transparent hover:bg-[var(--gs-surface-inner)]/65'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <Avatar name={t.name} color={t.avatarColor} size="sm" />
                            {threadAiOn && (
                              <span
                                title="AI Assistant active on this chat"
                                className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--gs-surface-solid)] flex items-center justify-center"
                              >
                                <Bot className="w-2 h-2 text-white" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-semibold text-[var(--gs-text-heading)] truncate">
                                {t.name}
                              </span>
                              <span className="text-[10px] font-mono text-[var(--gs-text-muted)] shrink-0">
                                {formatShortTime(t.lastTimestamp)}
                              </span>
                            </div>
                            <div className="text-[11px] text-[var(--gs-text-secondary)] truncate mt-0.5">
                              {t.subtitle}
                            </div>
                            <div className="flex items-center justify-between gap-1.5 mt-1">
                              <span className="text-[10px] text-[var(--gs-text-muted)] truncate">
                                {threadThinking ? 'AI Assistant is replying...' : t.lastMessageText}
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                {unreadAi > 0 && !isActive && (
                                  <span
                                    title="AI handled replies in background"
                                    className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-[var(--gs-accent)] text-white font-bold"
                                  >
                                    +{unreadAi} AI
                                  </span>
                                )}
                                {threadReady ? (
                                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold">
                                    Confirm
                                  </span>
                                ) : threadAiOn ? (
                                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
                                    AI On
                                  </span>
                                ) : (
                                  <span
                                    className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-full font-semibold ${
                                      t.badgeTone === 'accent'
                                        ? 'bg-[var(--gs-accent)]/15 text-[var(--gs-accent)]'
                                        : t.badgeTone === 'info'
                                        ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                                        : t.badgeTone === 'success'
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-black/10 text-[var(--gs-text-muted)]'
                                    }`}
                                  >
                                    {t.badgeLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* RIGHT PANE: ACTIVE CONVERSATION HISTORY + CHAT BY AI CONTROL + "+" COMPOSER */}
              <div className={`${mobileShowChat ? 'flex' : 'hidden md:flex'} flex-col min-h-0 min-w-0`}>
                {activeThread ? (
                  <>
                    {/* Active Chat Header with Prominent "Chat by AI" Toggle */}
                    <div className="px-4 py-3 border-b border-[var(--gs-divider)] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => setMobileShowChat(false)}
                          className="md:hidden p-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-[var(--gs-text-primary)] cursor-pointer shrink-0"
                          aria-label="Back to conversations"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <Avatar name={activeThread.name} color={activeThread.avatarColor} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--gs-text-heading)] truncate">
                              {activeThread.name}
                            </span>
                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full gs-surface-inner text-[var(--gs-text-secondary)] shrink-0">
                              {activeThread.kind === 'CUSTOMER' ? (
                                <UserIcon className="w-2.5 h-2.5" />
                              ) : (
                                <Building2 className="w-2.5 h-2.5" />
                              )}
                              {activeThread.badgeLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--gs-text-muted)] truncate">
                            {activeThread.subtitle}
                          </div>
                        </div>
                      </div>

                      {/* Right Controls: Chat by AI / Take Over + Quick Links */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleAiForThread(activeThread.id, !isAiEnabled)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isAiEnabled
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500 shadow-sm'
                              : 'bg-[var(--gs-accent)] hover:opacity-95 text-white border-transparent shadow-sm'
                          }`}
                          title={
                            isAiEnabled
                              ? 'AI is actively handling this chat. Click to take over manually.'
                              : 'Hand over this chat to your profile-trained AI Assistant (runs in background even when you switch chats).'
                          }
                        >
                          {isAiEnabled ? (
                            <>
                              <Hand className="w-3.5 h-3.5" />
                              <span>AI Active · Take Over</span>
                            </>
                          ) : (
                            <>
                              <Bot className="w-3.5 h-3.5" />
                              <span>Chat by AI</span>
                            </>
                          )}
                        </button>

                        {activeThread.kind === 'LEAD' && activeThread.business && (
                          <>
                            <button
                              type="button"
                              onClick={() => onOpenLeadDetails(activeThread.business!)}
                              className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-[11px] font-medium text-[var(--gs-text-primary)] hover:border-[var(--gs-accent)] cursor-pointer"
                            >
                              Lead
                            </button>
                            <button
                              type="button"
                              onClick={() => onViewLeadDemo(activeThread.business!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-[11px] font-medium text-[var(--gs-accent)] hover:border-[var(--gs-accent)] cursor-pointer"
                            >
                              <span>Demo</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Active AI Assistant Status & Safety Guardrail Bar */}
                    {isAiEnabled && (
                      <div className="px-4 py-2 border-b border-[var(--gs-divider)] bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 min-w-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="truncate">
                            <strong>AI Assistant active</strong> · Using your Profile & Website Budgets · Runs in background if you switch chats · Will <strong>never confirm a final deal</strong> without you.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSimulateClientReply(activeThread.id)}
                          disabled={isAiThinking}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 font-semibold text-[10px] cursor-pointer shrink-0 disabled:opacity-50"
                          title="Simulate the client sending a follow-up question to watch your AI reply"
                        >
                          <Zap className="w-3 h-3" />
                          <span>Simulate Client Reply</span>
                        </button>
                      </div>
                    )}

                    {/* Collected Requirements Brief Strip (extracted by AI for Freelancer Review) */}
                    {hasCollectedBrief && collectedBrief && (
                      <div className="px-4 py-2 border-b border-[var(--gs-divider)] gs-surface-inner flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono uppercase font-bold text-[var(--gs-accent)]">
                            AI Brief:
                          </span>
                          {collectedBrief.projectType && (
                            <span className="px-2 py-0.5 rounded-full gs-surface border border-[var(--gs-border)] text-[10px] text-[var(--gs-text-primary)]">
                              {collectedBrief.projectType}
                            </span>
                          )}
                          {collectedBrief.features.slice(0, 3).map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded-full gs-surface border border-[var(--gs-border)] text-[10px] text-[var(--gs-text-secondary)]"
                            >
                              {f}
                            </span>
                          ))}
                          {collectedBrief.budgetMentioned && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--gs-accent)]/15 text-[var(--gs-accent)] text-[10px] font-mono font-semibold">
                              Budget: {collectedBrief.budgetMentioned}
                            </span>
                          )}
                          {collectedBrief.timeline && (
                            <span className="px-2 py-0.5 rounded-full gs-surface border border-[var(--gs-border)] text-[10px] text-[var(--gs-text-secondary)]">
                              {collectedBrief.timeline}
                            </span>
                          )}
                        </div>
                        {activeAiState?.status === 'READY_FOR_CONFIRMATION' && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 shrink-0">
                            Ready for your confirmation
                          </span>
                        )}
                      </div>
                    )}

                    {/* Message History Stream */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                      {activeMessages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-[var(--gs-text-muted)]">
                          Start the conversation with {activeThread.name} below, or click <strong>&nbsp;Chat by AI</strong>.
                        </div>
                      ) : (
                        activeMessages.map((m) => (
                          <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[82%] sm:max-w-[75%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed space-y-2 ${
                                m.mine
                                  ? 'bg-[var(--gs-accent)] text-white rounded-br-md'
                                  : 'gs-surface-inner text-[var(--gs-text-primary)] border border-[var(--gs-border)] rounded-bl-md'
                              }`}
                            >
                              <div
                                className={`flex items-center justify-between gap-4 text-[10px] font-mono ${
                                  m.mine ? 'text-white/80' : 'text-[var(--gs-text-muted)]'
                                }`}
                              >
                                <span className="font-semibold flex items-center gap-1">
                                  {m.isAi && <Bot className="w-3 h-3" />}
                                  {m.senderLabel}
                                </span>
                                <span>{formatShortTime(m.timestamp)}</span>
                              </div>

                              {/* Rich Attachments inside Bubble */}
                              {m.attachments.length > 0 && (
                                <div className="space-y-2">
                                  {m.attachments.map((att) => {
                                    if (att.kind === 'IMAGE') {
                                      return (
                                        <button
                                          key={att.id}
                                          type="button"
                                          onClick={() => setLightboxImg(att.url)}
                                          className="block w-full rounded-xl overflow-hidden border border-black/10 cursor-pointer group text-left"
                                        >
                                          <img
                                            src={att.url}
                                            alt={att.title}
                                            className="w-full max-h-56 object-cover group-hover:scale-[1.02] transition-transform"
                                          />
                                          <div
                                            className={`px-2.5 py-1 text-[10px] flex items-center justify-between ${
                                              m.mine ? 'bg-black/20 text-white/90' : 'bg-black/5 text-[var(--gs-text-secondary)]'
                                            }`}
                                          >
                                            <span className="truncate">{att.title}</span>
                                            {att.fileSize && <span className="font-mono shrink-0 ml-2">{att.fileSize}</span>}
                                          </div>
                                        </button>
                                      );
                                    }
                                    if (att.kind === 'VIDEO') {
                                      return (
                                        <div key={att.id} className="rounded-xl overflow-hidden border border-black/15 bg-black">
                                          <video src={att.url} controls className="w-full max-h-56" />
                                          <div className="px-2.5 py-1 text-[10px] text-white/80 flex items-center justify-between">
                                            <span className="truncate">{att.title}</span>
                                            {att.fileSize && <span className="font-mono shrink-0 ml-2">{att.fileSize}</span>}
                                          </div>
                                        </div>
                                      );
                                    }
                                    if (att.kind === 'DEMO' || att.kind === 'LINK') {
                                      return (
                                        <a
                                          key={att.id}
                                          href={att.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className={`flex items-center gap-2.5 p-2 rounded-xl border transition-opacity hover:opacity-95 ${
                                            m.mine
                                              ? 'bg-black/20 border-white/20 text-white'
                                              : 'gs-surface border-[var(--gs-border)] text-[var(--gs-text-primary)]'
                                          }`}
                                        >
                                          {att.thumbnailUrl ? (
                                            <img
                                              src={att.thumbnailUrl}
                                              alt={att.title}
                                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                                            />
                                          ) : (
                                            <div
                                              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                                m.mine ? 'bg-white/15' : 'bg-[var(--gs-accent)]/15 text-[var(--gs-accent)]'
                                              }`}
                                            >
                                              {att.kind === 'DEMO' ? <Globe className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                                            </div>
                                          )}
                                          <div className="min-w-0 flex-1">
                                            <div className="font-semibold text-xs truncate">{att.title}</div>
                                            {att.subtitle && (
                                              <div className={`text-[10px] truncate ${m.mine ? 'text-white/75' : 'text-[var(--gs-text-muted)]'}`}>
                                                {att.subtitle}
                                              </div>
                                            )}
                                            <div className={`text-[10px] font-semibold mt-0.5 inline-flex items-center gap-1 ${m.mine ? 'text-white' : 'text-[var(--gs-accent)]'}`}>
                                              <span>{att.kind === 'DEMO' ? 'Open Live Demo' : 'Open Link'}</span>
                                              <ExternalLink className="w-2.5 h-2.5" />
                                            </div>
                                          </div>
                                        </a>
                                      );
                                    }
                                    return (
                                      <a
                                        key={att.id}
                                        href={att.url}
                                        download={att.title}
                                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${
                                          m.mine
                                            ? 'bg-black/20 border-white/20 text-white'
                                            : 'gs-surface border-[var(--gs-border)] text-[var(--gs-text-primary)]'
                                        }`}
                                      >
                                        <FileText className="w-4 h-4 shrink-0" />
                                        <div className="min-w-0 flex-1">
                                          <div className="text-xs font-semibold truncate">{att.title}</div>
                                          {att.fileSize && (
                                            <div className={`text-[10px] font-mono ${m.mine ? 'text-white/75' : 'text-[var(--gs-text-muted)]'}`}>
                                              {att.fileSize}
                                            </div>
                                          )}
                                        </div>
                                      </a>
                                    );
                                  })}
                                </div>
                              )}

                              {m.text && (
                                <p className="whitespace-pre-line break-words">
                                  {renderMessageWithLinks(m.text, m.mine)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                      {isAiThinking && (
                        <div className="flex justify-end">
                          <div className="px-3.5 py-2 rounded-2xl rounded-br-md bg-[var(--gs-accent)]/85 text-white text-xs flex items-center gap-2">
                            <Bot className="w-3.5 h-3.5 animate-pulse" />
                            <span>AI Assistant is replying on your behalf...</span>
                          </div>
                        </div>
                      )}
                      <div ref={endOfMessagesRef} />
                    </div>

                    {/* Staged Attachments Preview Strip (before sending) */}
                    {stagedAttachments.length > 0 && (
                      <div className="px-3 pt-2.5 pb-1 border-t border-[var(--gs-divider)] flex flex-wrap gap-2 shrink-0">
                        {stagedAttachments.map((att) => (
                          <div
                            key={att.id}
                            className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-xs max-w-[230px]"
                          >
                            {att.thumbnailUrl ? (
                              <img src={att.thumbnailUrl} alt={att.title} className="w-6 h-6 rounded object-cover shrink-0" />
                            ) : att.kind === 'VIDEO' ? (
                              <Film className="w-3.5 h-3.5 text-[var(--gs-accent)] shrink-0" />
                            ) : att.kind === 'DEMO' ? (
                              <Globe className="w-3.5 h-3.5 text-[var(--gs-accent)] shrink-0" />
                            ) : att.kind === 'LINK' ? (
                              <Link2 className="w-3.5 h-3.5 text-[var(--gs-accent)] shrink-0" />
                            ) : (
                              <Paperclip className="w-3.5 h-3.5 text-[var(--gs-accent)] shrink-0" />
                            )}
                            <span className="truncate text-[11px] font-medium text-[var(--gs-text-primary)]">{att.title}</span>
                            <button
                              type="button"
                              onClick={() => setStagedAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                              className="p-0.5 rounded-full hover:bg-black/10 text-[var(--gs-text-muted)] hover:text-[var(--gs-text-heading)] cursor-pointer shrink-0"
                              aria-label="Remove attachment"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Message Composer with "+" Share Menu (Demos, Links, Photos, Videos, Files) */}
                    <form
                      onSubmit={handleSend}
                      className="p-3 border-t border-[var(--gs-divider)] flex items-center gap-2 shrink-0 relative"
                    >
                      {/* Hidden Native File Inputs */}
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          handleFileUpload(e.target.files, 'IMAGE');
                          e.target.value = '';
                        }}
                      />
                      <input
                        ref={mediaFileInputRef}
                        type="file"
                        accept="video/*,.pdf,.doc,.docx,.ppt,.pptx,.zip,.txt"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          handleFileUpload(e.target.files, 'MEDIA');
                          e.target.value = '';
                        }}
                      />

                      {/* "+" Share Button & Floating Picker Popover */}
                      <div ref={attachContainerRef} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setAttachMenuOpen((v) => !v);
                            setAttachPanel('menu');
                          }}
                          title="Share portfolio demo, website link, image, video, or file"
                          aria-label="Attach or share work"
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            attachMenuOpen
                              ? 'bg-[var(--gs-accent)] text-white border-[var(--gs-accent)] rotate-45'
                              : 'gs-surface-inner border-[var(--gs-border)] text-[var(--gs-text-primary)] hover:border-[var(--gs-accent)] hover:text-[var(--gs-accent)]'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>

                        {attachMenuOpen && (
                          <div className="absolute bottom-12 left-0 w-72 sm:w-80 rounded-2xl gs-surface-solid border border-[var(--gs-border)] shadow-2xl overflow-hidden z-40">
                            {attachPanel === 'menu' && (
                              <div className="p-2 space-y-1">
                                <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--gs-text-muted)]">
                                  Share with {activeThread.name}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setAttachPanel('demos')}
                                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-[var(--gs-surface-inner)] text-left cursor-pointer transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-[var(--gs-accent)]/15 text-[var(--gs-accent)] flex items-center justify-center shrink-0">
                                    <Globe className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[var(--gs-text-heading)]">Portfolio & Demo Websites</div>
                                    <div className="text-[10px] text-[var(--gs-text-muted)]">Send your past work or live demo link</div>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAttachPanel('link')}
                                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-[var(--gs-surface-inner)] text-left cursor-pointer transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                                    <Link2 className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[var(--gs-text-heading)]">Website / Custom Link</div>
                                    <div className="text-[10px] text-[var(--gs-text-muted)]">Paste any live site, Behance, or GitHub URL</div>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => imageInputRef.current?.click()}
                                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-[var(--gs-surface-inner)] text-left cursor-pointer transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <ImageIcon className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[var(--gs-text-heading)]">Photo / Screenshot</div>
                                    <div className="text-[10px] text-[var(--gs-text-muted)]">Share designs, mockups, or pictures</div>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => mediaFileInputRef.current?.click()}
                                  className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-[var(--gs-surface-inner)] text-left cursor-pointer transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                    <Film className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[var(--gs-text-heading)]">Video / Document File</div>
                                    <div className="text-[10px] text-[var(--gs-text-muted)]">Upload walkthrough video, PDF, or proposal</div>
                                  </div>
                                </button>
                              </div>
                            )}

                            {attachPanel === 'demos' && (
                              <div className="p-3 space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setAttachPanel('menu')}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)] cursor-pointer"
                                  >
                                    <ArrowLeft className="w-3.5 h-3.5" /> Portfolio & Demos
                                  </button>
                                  <span className="text-[10px] font-mono text-[var(--gs-text-muted)]">
                                    {filteredShareableWork.length}
                                  </span>
                                </div>
                                <input
                                  value={demoSearch}
                                  onChange={(e) => setDemoSearch(e.target.value)}
                                  placeholder="Filter demos or past work..."
                                  className="w-full px-2.5 py-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] focus:outline-none focus:border-[var(--gs-accent)]"
                                />
                                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-0.5">
                                  {filteredShareableWork.map((item) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => handleAttachWorkItem(item)}
                                      className="w-full flex items-center gap-2.5 p-2 rounded-xl gs-surface-inner hover:border-[var(--gs-accent)] border border-transparent text-left cursor-pointer transition-all"
                                    >
                                      {item.thumbnailUrl ? (
                                        <img
                                          src={item.thumbnailUrl}
                                          alt={item.title}
                                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                                        />
                                      ) : (
                                        <div className="w-10 h-10 rounded-lg bg-[var(--gs-accent)]/15 text-[var(--gs-accent)] flex items-center justify-center shrink-0">
                                          <Globe className="w-4 h-4" />
                                        </div>
                                      )}
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="text-xs font-semibold text-[var(--gs-text-heading)] truncate">
                                            {item.title}
                                          </span>
                                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full gs-surface text-[var(--gs-accent)] shrink-0">
                                            {item.source}
                                          </span>
                                        </div>
                                        <div className="text-[10px] text-[var(--gs-text-muted)] truncate">{item.subtitle}</div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {attachPanel === 'link' && (
                              <div className="p-3 space-y-2.5">
                                <button
                                  type="button"
                                  onClick={() => setAttachPanel('menu')}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)] cursor-pointer"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" /> Share Website Link
                                </button>
                                <div className="space-y-2">
                                  <input
                                    value={linkTitle}
                                    onChange={(e) => setLinkTitle(e.target.value)}
                                    placeholder="Label (e.g. Previous Clinic Website)"
                                    className="w-full px-2.5 py-2 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] focus:outline-none focus:border-[var(--gs-accent)]"
                                  />
                                  <input
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    placeholder="https://example.com or /demo/..."
                                    className="w-full px-2.5 py-2 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] focus:outline-none focus:border-[var(--gs-accent)]"
                                  />
                                  <button
                                    type="button"
                                    disabled={!linkUrl.trim()}
                                    onClick={handleAddCustomLink}
                                    className="w-full py-2 rounded-lg bg-[var(--gs-accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-45"
                                  >
                                    Attach Link
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={
                          isAiEnabled
                            ? `Type a message to take over from AI in ${activeThread.name}'s chat...`
                            : `Message ${activeThread.name}...`
                        }
                        className="flex-1 min-w-0 px-3.5 py-2 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] placeholder:text-[var(--gs-text-muted)] focus:outline-none focus:border-[var(--gs-accent)]"
                      />
                      <button
                        type="submit"
                        disabled={!draft.trim() && stagedAttachments.length === 0}
                        className="px-4 py-2 rounded-xl bg-[var(--gs-accent)] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isAiEnabled ? 'Take Over & Send' : 'Send'}</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs text-[var(--gs-text-muted)]">
                    Select a conversation from the list to view history.
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* SECONDARY TAB: SCHEDULED FOLLOW-UPS QUEUE */}
      {section === 'followups' && (
        <div className="space-y-3">
          {readyFollowUps.length === 0 ? (
            <div className="gs-surface rounded-2xl p-10 text-center space-y-2">
              <Check className="w-7 h-7 text-emerald-500 mx-auto" />
              <div className="text-sm font-semibold text-[var(--gs-text-heading)]">All follow-ups reviewed</div>
              <p className="text-xs text-[var(--gs-text-muted)]">No pending follow-up drafts right now.</p>
            </div>
          ) : (
            readyFollowUps.map((fu) => {
              const isEditing = editingFollowUpId === fu.id;
              return (
                <div key={fu.id} className="gs-surface rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-[var(--gs-text-heading)]">{fu.businessName}</div>
                      <div className="text-[11px] text-[var(--gs-text-muted)]">
                        Touch #{fu.touchNumber} · {fu.subject}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full gs-surface-inner text-[var(--gs-accent)] font-semibold">
                      READY TO SEND
                    </span>
                  </div>

                  {isEditing ? (
                    <textarea
                      rows={5}
                      value={followUpDraft}
                      onChange={(e) => setFollowUpDraft(e.target.value)}
                      className="w-full p-3 rounded-xl gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] focus:outline-none focus:border-[var(--gs-accent)]"
                    />
                  ) : (
                    <div className="p-3.5 rounded-xl gs-surface-inner text-xs text-[var(--gs-text-primary)] whitespace-pre-line leading-relaxed">
                      {fu.body}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onFollowUpAction(fu.id, 'skip')}
                      className="px-3 py-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)] flex items-center gap-1 cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" /> Skip
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setEditingFollowUpId(null);
                        } else {
                          setEditingFollowUpId(fu.id);
                          setFollowUpDraft(fu.body);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg gs-surface-inner border border-[var(--gs-border)] text-xs text-[var(--gs-text-primary)] cursor-pointer"
                    >
                      {isEditing ? 'Cancel Edit' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onFollowUpAction(fu.id, 'approve', isEditing ? followUpDraft : undefined);
                        setEditingFollowUpId(null);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-[var(--gs-accent)] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Approve & Send
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Fullscreen Lightbox for Shared Images */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={lightboxImg} alt="Shared preview" className="max-h-[85vh] rounded-2xl shadow-2xl object-contain" />
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/70 text-white cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Star,
  MapPin,
  BookmarkCheck,
  Globe,
  RotateCcw,
  Check,
  User,
} from 'lucide-react';
import { BrandLogo, BrandLogoBadge } from '../BrandLogo.tsx';
import {
  leadService,
  type AiParsedIntent,
  type EnrichedLead,
} from '../../services/leadService.ts';
import { Badge } from '../ui/index.tsx';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  leads?: EnrichedLead[];
  intent?: AiParsedIntent;
  followUps?: string[];
  timestamp: string;
}

interface AiLeadChatPanelProps {
  freelancerId: string;
  selectedIds: string[];
  onToggleSelect: (businessId: string) => void;
  onSaveLead: (businessId: string) => Promise<void>;
  onSaveMany: (businessIds: string[]) => Promise<void>;
  onOpenStudio: (businessId: string) => void;
  onLeadsDiscovered: (leads: EnrichedLead[], summaryLabel: string) => void;
}

const WS_TONE: Record<string, 'warning' | 'danger' | 'info' | 'success' | 'neutral'> = {
  NONE: 'warning',
  BROKEN: 'danger',
  UNDER_CONSTRUCTION: 'danger',
  OUTDATED: 'info',
  WORKING: 'success',
};

const STARTER_PROMPTS = [
  'Top 5 restaurants in DHA Lahore within 5 km with no website',
  'Islamabad F-7 mein top dental clinics dhondo jinki website broken ya outdated ho',
  'Best rated cafes in Gulberg Lahore within 3 km with 100+ reviews',
  'Top gyms & salons in Karachi Clifton needing a modern website',
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-[#F4EBD9] font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const AiLeadChatPanel: React.FC<AiLeadChatPanelProps> = ({
  freelancerId,
  selectedIds,
  onToggleSelect,
  onSaveLead,
  onSaveMany,
  onOpenStudio,
  onLeadsDiscovered,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Salam! Main aapka **Gig Scout AI Lead Finder** hoon. Mujhe batayein aapko kis type ke businesses chahiye — city, area, KM range, category, ya website condition — aur main aapke liye **top-ranked leads** nikaal kar dunga.',
      followUps: STARTER_PROMPTS,
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeIntent, setActiveIntent] = useState<AiParsedIntent | undefined>(undefined);
  const [lastLeadIds, setLastLeadIds] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: 'u-' + Date.now(),
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const result = await leadService.aiDiscoverBusinesses(
        freelancerId,
        trimmed,
        activeIntent,
        lastLeadIds
      );

      setActiveIntent(result.intent);
      const ids = result.leads.map((l) => l.business.id);
      setLastLeadIds(ids);

      const aiMsg: ChatMessage = {
        id: 'a-' + Date.now(),
        role: 'assistant',
        text: result.reply,
        leads: result.leads,
        intent: result.intent,
        followUps: result.followUpSuggestions,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      if (result.leads.length > 0) {
        onLeadsDiscovered(
          result.leads,
          `AI Top ${result.leads.length} ${result.intent.category} in ${result.intent.area}, ${result.intent.city} (${result.intent.radiusKm} km)`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setActiveIntent(undefined);
    setLastLeadIds([]);
    setMessages([
      {
        id: 'welcome-' + Date.now(),
        role: 'assistant',
        text: 'New chat started! Batayein kis area, category aur KM range mein top businesses find karne hain?',
        followUps: STARTER_PROMPTS,
        timestamp: 'Now',
      },
    ]);
  };

  return (
    <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#26211C] bg-[#15120F] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BrandLogoBadge size="md" />
          <div>
            <div className="text-xs font-bold text-[#F4EBD9] flex items-center gap-2">
              AI Business Lead Finder
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E07A5F]/15 text-[#E07A5F] border border-[#E07A5F]/30">
                Freelancer Assistant
              </span>
            </div>
            <div className="text-[11px] text-[#8C7F73]">
              Chat naturally in English or Roman Urdu to find and refine top business leads
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeIntent && (
            <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono">
              <span className="px-2 py-0.5 rounded bg-[#201B16] border border-[#332A22] text-[#D4A373]">
                {activeIntent.area}, {activeIntent.city}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#201B16] border border-[#332A22] text-[#C4B5A5]">
                {activeIntent.category}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#201B16] border border-[#332A22] text-[#E07A5F]">
                {activeIntent.radiusKm} km
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleResetChat}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1F1915] hover:bg-[#29221C] border border-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> New Chat
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="p-4 space-y-4 h-[440px] overflow-y-auto bg-[#12100E]/60">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-[#241D17] border border-[#332A22] flex items-center justify-center shrink-0 mt-0.5 p-1">
                <BrandLogo className="w-full h-full" />
              </div>
            )}

            <div className={`max-w-[90%] sm:max-w-[82%] space-y-3 ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div
                className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#E07A5F] text-[#12100E] font-medium rounded-tr-sm'
                    : 'bg-[#181512] border border-[#2B241D] text-[#D7C8B6] rounded-tl-sm'
                }`}
              >
                {renderFormattedText(msg.text)}
              </div>

              {/* Ranked Business Cards inside AI Reply */}
              {msg.leads && msg.leads.length > 0 && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {msg.leads.map((lead, idx) => {
                      const isSelected = selectedIds.includes(lead.business.id);
                      // Refresh live saved status from service
                      const live = leadService.getById(lead.business.id) || lead;
                      return (
                        <div
                          key={lead.business.id}
                          className={`p-3 rounded-xl bg-[#181512] border transition-all flex flex-col justify-between gap-2.5 ${
                            isSelected ? 'border-[#E07A5F]' : 'border-[#2B241D] hover:border-[#3D3328]'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="px-1.5 py-0.5 rounded bg-[#E07A5F]/20 text-[#E07A5F] font-mono text-[10px] font-bold">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-semibold text-xs text-[#F4EBD9] truncate">
                                    {live.business.name}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#8C7F73] mt-0.5 flex items-center gap-1.5 flex-wrap">
                                  <span>{live.business.category}</span>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-0.5">
                                    <MapPin className="w-2.5 h-2.5 text-[#E07A5F]" />
                                    {live.meta.distanceKm !== undefined ? `${live.meta.distanceKm} km` : live.business.city}
                                  </span>
                                </div>
                              </div>
                              <span className="font-mono text-xs font-bold text-[#E07A5F] shrink-0">
                                {live.computedScore}/100
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="inline-flex items-center gap-1 text-[#F4EBD9]">
                                <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                                {live.business.rating.toFixed(1)} ({live.business.reviewCount})
                              </span>
                              {live.business.hasWebsite && live.meta.websiteStatus !== 'NONE' ? (
                                <Badge tone="success">Has Website</Badge>
                              ) : (
                                <Badge tone="warning">No Website</Badge>
                              )}
                            </div>

                            {live.meta.aiReason && (
                              <p className="text-[11px] text-[#A89A8C] bg-[#14110E] border border-[#241E19] rounded-lg px-2.5 py-1.5 leading-snug">
                                {live.meta.aiReason}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 pt-1 border-t border-[#241E19]">
                            <button
                              type="button"
                              onClick={() => onToggleSelect(live.business.id)}
                              className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#E07A5F]/20 border-[#E07A5F] text-[#E07A5F]'
                                  : 'bg-[#201B16] border-[#332A22] text-[#C4B5A5] hover:text-[#F4EBD9]'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                            <button
                              type="button"
                              disabled={live.meta.saved}
                              onClick={() => onSaveLead(live.business.id)}
                              className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#68D391]/15 hover:bg-[#68D391]/25 border border-[#68D391]/35 text-[#68D391] text-[11px] font-semibold cursor-pointer disabled:opacity-55"
                            >
                              <BookmarkCheck className="w-3 h-3" />
                              {live.meta.saved ? 'Saved' : 'Save Lead'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenStudio(live.business.id)}
                              className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#241E19] hover:bg-[#332A22] text-[#F4EBD9] text-[11px] font-medium cursor-pointer"
                            >
                              <Globe className="w-3 h-3 text-[#E07A5F]" /> Demo
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Save All Quick Action */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSaveMany(msg.leads!.map((l) => l.business.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#68D391] hover:bg-[#57C280] text-[#12100E] text-[11px] font-bold cursor-pointer"
                    >
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      Save All {msg.leads.length} Top Matches to My Leads
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Follow-up / Starter Suggestion Chips */}
              {msg.followUps && msg.followUps.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {msg.followUps.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendPrompt(chip)}
                      className="px-2.5 py-1 rounded-full bg-[#1E1915] hover:bg-[#29221C] border border-[#332A22] hover:border-[#E07A5F]/50 text-[11px] text-[#C4B5A5] hover:text-[#F4EBD9] transition-colors cursor-pointer text-left"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-[#2B231D] border border-[#3D3328] flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-[#D4A373]" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#241D17] border border-[#332A22] flex items-center justify-center p-1">
              <BrandLogo className="w-full h-full" />
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-[#181512] border border-[#2B241D] text-xs text-[#9E9084] flex items-center gap-2">
              <span className="inline-flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E07A5F] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#E07A5F] animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#E07A5F] animate-bounce [animation-delay:300ms]" />
              </span>
              <span>Scanning & ranking top businesses...</span>
            </div>
          </div>
        )}
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t border-[#26211C] bg-[#15120F] flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI e.g. 'Find top 5 restaurants in DHA Lahore within 3 km with no website'..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#332A22] focus:border-[#E07A5F] focus:outline-none text-xs text-[#F4EBD9] placeholder-[#7C7065]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          Ask AI
        </button>
      </form>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Inbox as InboxIcon, 
  Send, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  SkipForward, 
  Edit3, 
  ExternalLink,
  ChevronRight,
  MessageSquare,
  Check
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { Business, FollowUpItem } from '../types.ts';

interface InboxViewProps {
  businesses: Business[];
  followUps: FollowUpItem[];
  onSendReply: (businessId: string, replyText: string) => void;
  onFollowUpAction: (followUpId: string, action: 'approve' | 'skip' | 'edit', updatedBody?: string) => void;
  onViewSite: (business: Business) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  businesses,
  followUps,
  onSendReply,
  onFollowUpAction,
  onViewSite
}) => {
  const [activeTab, setActiveTab] = useState<'replies' | 'followups'>('replies');
  
  // Filter businesses that replied
  const repliedBusinesses = businesses.filter(b => b.status === 'RESPONDED' || (b.conversations && b.conversations.length > 1));
  const [selectedBizId, setSelectedBizId] = useState<string>(repliedBusinesses[0]?.id || '');
  const [replyDraft, setReplyDraft] = useState('');
  const [isDraftingAi, setIsDraftingAi] = useState(false);

  // Follow-ups queue index (e.g. 1 of 4)
  const readyFollowUps = followUps.filter(f => f.status === 'READY');
  const [currentFollowUpIdx, setCurrentFollowUpIdx] = useState(0);
  const [isEditingFollowUp, setIsEditingFollowUp] = useState(false);
  const [followUpEditBody, setFollowUpEditBody] = useState('');

  const currentFollowUp = readyFollowUps[currentFollowUpIdx];

  const selectedBusiness = businesses.find(b => b.id === selectedBizId) || repliedBusinesses[0];

  const handleDraftAiReply = () => {
    if (!selectedBusiness) return;
    setIsDraftingAi(true);
    setTimeout(() => {
      if (selectedBusiness.name.includes('Beckwith')) {
        setReplyDraft(`Hi Hannah,\n\nYes, absolutely! We can integrate a direct booking calendar that syncs right with your schedule and Google Calendar — with 0% commission fees unlike Fresha.\n\nWould you like me to connect that on a test link for you to try tomorrow?\n\nBest,\nSam`);
      } else if (selectedBusiness.name.includes('Larkspur')) {
        setReplyDraft(`Hi! Thursday sounds great. Does 11:30 AM or 3:00 PM work better for a quick 10-minute walkthrough?\n\nBest,\nSam`);
      } else if (selectedBusiness.name.includes('Mesa Verde')) {
        setReplyDraft(`Hey Marcus, glad you liked it! To keep it live permanently on your own domain with the booking deposit setup is a simple one-off $450, including 1 year of managed hosting.\n\nI can have it pointed to your domain by tonight if that works for you.\n\nSam`);
      } else {
        setReplyDraft(`Hi! Thanks so much for your note. We would love to help you get this live on your custom domain with all features enabled. When would be a good time for a quick 5-minute call?\n\nBest regards,\nSam`);
      }
      setIsDraftingAi(false);
    }, 700);
  };

  const handleSendCurrentReply = () => {
    if (!replyDraft.trim() || !selectedBusiness) return;
    onSendReply(selectedBusiness.id, replyDraft);
    setReplyDraft('');
  };

  const handleApproveCurrentFollowUp = () => {
    if (!currentFollowUp) return;
    onFollowUpAction(currentFollowUp.id, 'approve', isEditingFollowUp ? followUpEditBody : undefined);
    setIsEditingFollowUp(false);
    if (currentFollowUpIdx >= readyFollowUps.length - 1) {
      setCurrentFollowUpIdx(0);
    }
  };

  const handleSkipCurrentFollowUp = () => {
    if (!currentFollowUp) return;
    onFollowUpAction(currentFollowUp.id, 'skip');
    if (currentFollowUpIdx >= readyFollowUps.length - 1) {
      setCurrentFollowUpIdx(0);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Inbox</h2>
        <p className="text-xs text-[#9E9084] mt-1">
          Businesses waiting to hear back from you. Reply while it's warm.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#26211C] pb-3">
        <button
          onClick={() => setActiveTab('replies')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'replies'
              ? 'bg-[#29221C] text-[#F4EBD9] font-bold shadow-sm'
              : 'text-[#8C7F73] hover:text-[#F4EBD9]'
          }`}
        >
          <span>Replies</span>
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-[#E07A5F] text-[#12100E] font-bold">
            {repliedBusinesses.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('followups');
            if (currentFollowUp) setFollowUpEditBody(currentFollowUp.body);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            activeTab === 'followups'
              ? 'bg-[#29221C] text-[#F4EBD9] font-bold shadow-sm'
              : 'text-[#8C7F73] hover:text-[#F4EBD9]'
          }`}
        >
          <span>Follow-ups</span>
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-[#2B231D] text-[#C4B5A5] border border-[#3D3228]">
            {readyFollowUps.length}
          </span>
        </button>
      </div>

      {/* TAB 1: REPLIES */}
      {activeTab === 'replies' && (
        <div className="space-y-4">
          {repliedBusinesses.map((b) => {
            const isExpanded = selectedBizId === b.id;
            const lastOwnerMsg = b.conversations ? [...b.conversations].reverse().find((c) => c.sender === 'owner') : undefined;

            return (
              <div 
                key={b.id} 
                className="bg-[#181512] border border-[#2B241D] rounded-xl p-5 space-y-4 hover:border-[#3D3328] transition-all"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-[#F4EBD9]">{b.name}</h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#3D2817] text-[#E07A5F] border border-[#593922] font-semibold uppercase">
                        RESPONDED
                      </span>
                    </div>
                    {lastOwnerMsg && (
                      <p className="text-xs text-[#E07A5F] font-medium mt-1 italic">
                        "{lastOwnerMsg.text}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onViewSite(b)}
                      className="text-xs text-[#8C7F73] hover:text-[#E07A5F] flex items-center gap-1 font-mono"
                    >
                      <span>their site</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setSelectedBizId(isExpanded ? '' : b.id)}
                      className="text-xs text-[#C4B5A5] hover:text-[#F4EBD9] font-medium"
                    >
                      {isExpanded ? 'Hide conversation' : 'View conversation'}
                    </button>
                  </div>
                </div>

                {/* Expanded Conversation Thread */}
                {isExpanded && (
                  <div className="pt-3 border-t border-[#26211C] space-y-4">
                    {/* Message bubbles */}
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {b.conversations?.map((msg, i) => (
                        <div
                          key={i}
                          className={`p-3.5 rounded-xl text-xs max-w-xl leading-relaxed ${
                            msg.sender === 'agency'
                              ? 'bg-[#1E1915] border border-[#2D251E] text-[#C4B5A5] mr-auto'
                              : 'bg-[#291E18] border border-[#473022] text-[#F4EBD9] ml-auto'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-[#8C7F73] mb-1 flex items-center justify-between">
                            <span>{msg.sender === 'agency' ? 'Gig Scout Digital Web Studio' : b.name}</span>
                            <span>{msg.timestamp.split('T')[0] || 'Recently'}</span>
                          </div>
                          <p className="whitespace-pre-line">{msg.text}</p>
                        </div>
                      ))}
                    </div>

                    {/* AI Draft & Reply Action */}
                    <div className="pt-2 space-y-3">
                      <div className="flex items-center justify-between">
                        <button
                          onClick={handleDraftAiReply}
                          disabled={isDraftingAi}
                          className="px-3 py-1.5 rounded-lg bg-[#241E18] hover:bg-[#2F2620] border border-[#3D3228] text-xs text-[#E07A5F] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <BrandLogo className="w-4 h-4" />
                          <span>{isDraftingAi ? 'Drafting AI Response...' : 'Draft a reply with AI'}</span>
                        </button>
                      </div>

                      <div className="relative">
                        <textarea
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Type your reply, or click 'Draft a reply with AI' above..."
                          rows={4}
                          className="w-full p-3.5 rounded-xl bg-[#14110E] border border-[#2B241D] text-xs text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none focus:border-[#E07A5F] leading-relaxed"
                        />
                        <button
                          onClick={handleSendCurrentReply}
                          disabled={!replyDraft.trim()}
                          className={`absolute bottom-3 right-3 px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            replyDraft.trim()
                              ? 'bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] shadow-sm'
                              : 'bg-[#2B231D] text-[#8C7F73] cursor-not-allowed'
                          }`}
                        >
                          <Send className="w-3 h-3" />
                          <span>Send Reply</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: FOLLOW-UPS (Mirroring video at 02:09 - 02:18) */}
      {activeTab === 'followups' && (
        <div className="space-y-6">
          {readyFollowUps.length > 0 && currentFollowUp ? (
            <div className="bg-[#181512] border border-[#2B241D] rounded-2xl p-8 max-w-2xl mx-auto space-y-6 text-center">
              {/* Header queue indicator */}
              <div className="flex items-center justify-between text-xs text-[#8C7F73] font-mono border-b border-[#26211C] pb-4">
                <span>{currentFollowUpIdx + 1} of {readyFollowUps.length}</span>
                <button
                  onClick={() => {
                    readyFollowUps.forEach(f => onFollowUpAction(f.id, 'approve'));
                  }}
                  className="text-[#68D391] hover:underline font-bold flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve all {readyFollowUps.length}</span>
                </button>
              </div>

              {/* Business Badge */}
              <div className="space-y-1">
                <div className="w-12 h-12 rounded-full bg-[#2A211A] border border-[#3D3025] flex items-center justify-center font-bold font-serif text-[#E07A5F] mx-auto text-lg">
                  {currentFollowUp.businessName.substring(0, 2).toUpperCase()}
                </div>
                <h3 className="text-xl font-bold text-[#F4EBD9] font-serif pt-2">{currentFollowUp.businessName}</h3>
                <p className="text-xs text-[#8C7F73]">
                  Touch #{currentFollowUp.touchNumber} · Sent initial pitch {currentFollowUp.lastOutreachDaysAgo} days ago
                </p>
              </div>

              {/* Message Card */}
              <div className="p-6 rounded-xl bg-[#14110E] border border-[#26211C] text-left text-xs space-y-3">
                <div className="font-mono text-[11px] text-[#8C7F73] pb-2 border-b border-[#1F1915]">
                  Subject: <span className="text-[#C4B5A5]">{currentFollowUp.subject}</span>
                </div>

                {isEditingFollowUp ? (
                  <textarea
                    value={followUpEditBody}
                    onChange={(e) => setFollowUpEditBody(e.target.value)}
                    rows={6}
                    className="w-full p-2.5 rounded bg-[#181512] border border-[#2B241D] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
                  />
                ) : (
                  <p className="text-[#F4EBD9] whitespace-pre-line leading-relaxed font-sans">
                    {currentFollowUp.body}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSkipCurrentFollowUp}
                    className="px-4 py-2 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#8C7F73] hover:text-[#F4EBD9] text-xs font-medium transition-colors"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => {
                      if (!isEditingFollowUp) setFollowUpEditBody(currentFollowUp.body);
                      setIsEditingFollowUp(!isEditingFollowUp);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#221B16] hover:bg-[#2C231C] text-[#C4B5A5] text-xs font-medium transition-colors"
                  >
                    {isEditingFollowUp ? 'Cancel Edit' : 'Edit'}
                  </button>
                </div>

                <button
                  onClick={handleApproveCurrentFollowUp}
                  className="px-6 py-2.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-semibold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Approve & Dispatch</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-[#181512] border border-[#2B241D] rounded-xl space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#68D391] mx-auto" />
              <h3 className="text-base font-semibold text-[#F4EBD9]">All caught up!</h3>
              <p className="text-xs text-[#8C7F73]">
                Zero follow-ups pending review today. Gig Scout will prepare tomorrow's batch at 09:00.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

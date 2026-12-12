import React, { useState } from 'react';
import { 
  Terminal, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  RefreshCw,
  Code2,
  FileText
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { PlatformSettings } from '../types.ts';

interface ConversationsViewProps {
  settings: PlatformSettings;
  onSendCommand: (command: string) => Promise<string | void>;
  onNavigateTab: (tab: any) => void;
}

export const ConversationsView: React.FC<ConversationsViewProps> = ({
  settings,
  onSendCommand,
  onNavigateTab
}) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp: string }>>([
    {
      role: 'assistant',
      text: 'Gig Scout Natural Language Command Center ready. You can instruct me to discover leads, rebuild websites, audit layouts, draft proposals, or manage client invoices.',
      timestamp: 'Just now'
    }
  ]);

  const pastConversations = [
    {
      id: 'c-1',
      title: 'Run Gig Scout ×2',
      snippet: 'Pitch sent to Hidamari Matcha. Their site is live and the email is on its way.',
      status: 'done',
      time: '3m ago'
    },
    {
      id: 'c-2',
      title: 'Find cafes in Las Vegas, NV',
      snippet: 'Searched Las Vegas and found 8 verified cafes without websites. Kept 5 into pipeline.',
      status: 'done',
      time: '42m ago'
    },
    {
      id: 'c-3',
      title: 'Run the pipeline ×2',
      snippet: 'Discovered and processed 2 target accounts in Cambridge and Harrogate.',
      status: 'done',
      time: '3h ago'
    },
    {
      id: 'c-4',
      title: 'Add online booking to beckwith-aesthetics',
      snippet: 'Integrated zero-commission appointment calendar syncing to Google Calendar.',
      status: 'done',
      time: '1d ago'
    }
  ];

  const quickPrompts = [
    'Draft an invoice for Hartford Electrical',
    'Find 5 cafes in Rawalpindi without websites',
    'Run the pipeline ×2',
    'Add online booking to Beckwith Aesthetics'
  ];

  const handleSubmit = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const commandText = customText || prompt;
    if (!commandText.trim()) return;

    setMessages((prev) => [...prev, { role: 'user', text: commandText, timestamp: 'Just now' }]);
    if (!customText) setPrompt('');
    setIsProcessing(true);

    try {
      const response = await onSendCommand(commandText);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: (typeof response === 'string' && response) || `Task executed successfully: "${commandText}". Pipeline and database updated.`,
          timestamp: 'Just now'
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Gig Scout encountered an issue processing: "${commandText}". Please retry.`,
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-[#F4EBD9] tracking-tight font-serif">Conversations</h2>
        <p className="text-xs text-[#9E9084] mt-1 max-w-2xl leading-relaxed">
          Ask Gig Scout anything — a question about your pipeline, a one-off task, a tweak to a site. Everything it has worked on lives below, terminal sessions included.
        </p>
      </div>

      {/* Main Command Input Box (Mirroring video at 02:53) */}
      <form onSubmit={(e) => handleSubmit(e)} className="bg-[#181512] border border-[#2B241D] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder='e.g. "Which businesses replied this week?" or "Draft an invoice for Hartford Electrical" or "Rebuild the hero section for smiths-plumbing"'
            className="w-full bg-transparent text-sm text-[#F4EBD9] placeholder-[#8C7F73] focus:outline-none resize-none leading-relaxed"
          />
        </div>

        {/* Controls row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#26211C]">
          <div className="flex items-center gap-2 text-xs font-mono text-[#8C7F73]">
            <span className="px-2 py-0.5 rounded bg-[#1F1915] border border-[#2B241D] text-[#E07A5F]">
              Asks first (Controlled)
            </span>
            <span className="px-2 py-0.5 rounded bg-[#1F1915] border border-[#2B241D] text-[#C4B5A5]">
              {settings.geminiModel}
            </span>
          </div>

          <button
            type="submit"
            disabled={isProcessing || !prompt.trim()}
            className={`px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              prompt.trim() && !isProcessing
                ? 'bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] shadow-md shadow-[#E07A5F]/20'
                : 'bg-[#29221C] text-[#8C7F73] cursor-not-allowed border border-[#332A22]'
            }`}
          >
            {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{isProcessing ? 'Executing tool...' : 'Execute Command'}</span>
          </button>
        </div>
      </form>

      {/* Suggested Quick Commands */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono text-[#8C7F73] uppercase tracking-wider">Suggested Actions:</span>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSubmit(undefined, q)}
              className="px-3 py-1.5 rounded-lg bg-[#181512] hover:bg-[#241E19] border border-[#2B241D] text-xs text-[#C4B5A5] hover:text-[#F4EBD9] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <BrandLogo className="w-3.5 h-3.5" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Conversation Messages */}
      {messages.length > 1 && (
        <div className="bg-[#14110E] border border-[#26211C] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F4EBD9] pb-2 border-b border-[#241F1A]">
            <Terminal className="w-3.5 h-3.5 text-[#E07A5F]" />
            <span>Active Terminal Execution</span>
          </div>
          <div className="space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#241B15] text-[#F4EBD9] border border-[#3D2C22] ml-8'
                    : 'bg-[#181512] text-[#C4B5A5] border border-[#26211C] mr-8'
                }`}
              >
                <div className="text-[10px] font-mono text-[#8C7F73] mb-1 flex justify-between">
                  <span>{m.role === 'user' ? 'Operator' : 'Gig Scout Agent'}</span>
                  <span>{m.timestamp}</span>
                </div>
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Past Conversations / Runs (Mirroring video at 02:53) */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-semibold text-[#F4EBD9]">All conversations & runs</h3>
        <div className="space-y-2">
          {pastConversations.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-xl bg-[#181512] border border-[#2B241D] hover:border-[#3D3328] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div>
                <h4 className="font-semibold text-xs text-[#F4EBD9] font-mono group-hover:text-[#E07A5F] transition-colors">
                  {c.title}
                </h4>
                <p className="text-xs text-[#8C7F73] mt-0.5 line-clamp-1">{c.snippet}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs font-mono text-[#8C7F73]">
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#183626] text-[#68D391] border border-[#22543D]">
                  {c.status}
                </span>
                <span>{c.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

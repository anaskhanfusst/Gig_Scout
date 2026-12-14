import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { deskService } from '../../services/deskService.ts';
import { pointsService } from '../../services/pointsService.ts';
import { templateName } from '../../data/demoTemplates.ts';
import { CHANNEL_WORD, MODE_WORD, type ChatSender } from '../../services/deskTypes.ts';
import { fieldCls, primaryBtn, quietBtn, ago } from './shared.tsx';

export const ChatsPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fpId = session!.freelancerProfile!.id;
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState(75000);

  const chats = db.chats
    .filter((c) => c.freelancerId === fpId)
    .slice()
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  const id = params.get('id') || chats[0]?.id || '';
  const chat = chats.find((c) => c.id === id) || null;

  useEffect(() => {
    if (chat?.unread) deskService.markRead(chat.id);
  }, [chat?.id, chat?.unread]);

  const post = (sender: ChatSender, text: string) => {
    if (!chat) return;
    deskService.sendMessage(chat.id, sender, text);
    if (sender === 'freelancer') {
      const pts = pointsService.award(fpId, 'AI_REPLY', `Replied in ${chat.title}`, `takeover:${chat.id}:${Date.now()}`);
      if (pts) toast(`Sent · +${pts} pts`, 'success');
    }
    setDraft('');
  };

  const convert = async () => {
    if (!chat) return;
    setBusy(true);
    try {
      const projectId = await deskService.convertChatToProject(chat.id, fpId, quote);
      const pts = pointsService.award(fpId, 'START_PROJECT', `Opened ${chat.title} as a project`, `project:${chat.businessId || chat.requirementId}`);
      toast(pts ? `Project opened · +${pts} pts` : 'Project opened', 'success');
      navigate(`/f/work?project=${projectId}`);
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Could not open a project', 'error');
    } finally {
      setBusy(false);
    }
  };

  const sendQuote = () => {
    if (!chat) return;
    const inv = deskService.createInvoice({
      freelancerId: fpId,
      clientName: chat.party,
      clientEmail: '',
      clientAddress: '',
      description: `Quote for ${chat.title}`,
      total: quote,
      businessId: chat.businessId,
      projectId: chat.projectId,
      chatId: chat.id,
    });
    toast(`${inv.invoiceNumber} sent`, 'success');
  };

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 max-w-6xl">
      <h2 className="font-serif text-2xl mb-4">AI chats</h2>
      <div className="grid lg:grid-cols-[220px_minmax(0,1fr)_240px] border border-[#2C2622] min-h-[32rem]">
        <div className="border-b lg:border-b-0 lg:border-r border-[#2C2622] max-h-[32rem] overflow-y-auto">
          {chats.length === 0 && <p className="px-3 py-6 text-[13px] text-[#8D8176]">No threads yet.</p>}
          {chats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setParams({ id: c.id })}
              className={`w-full text-left px-3 py-3 border-t border-[#2C2622] first:border-t-0 cursor-pointer ${c.id === chat?.id ? 'bg-[#181512]' : 'hover:bg-[#161310]'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] truncate">{c.title}</span>
                {c.unread && <span className="w-1.5 h-1.5 bg-[#F3EADF] shrink-0" />}
              </div>
              <div className="text-[11px] text-[#8D8176] mt-1">
                {CHANNEL_WORD[c.channel]} · {MODE_WORD[c.mode]}
              </div>
            </button>
          ))}
        </div>

        <div className="p-4 flex flex-col min-h-[24rem] border-b lg:border-b-0 lg:border-r border-[#2C2622]">
          {!chat && <p className="text-[13px] text-[#8D8176]">Select a thread.</p>}
          {chat && (
            <>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <div className="text-[13px]">{chat.title}</div>
                  <div className="text-[11px] text-[#8D8176]">{MODE_WORD[chat.mode]}</div>
                </div>
                {chat.mode === 'HUMAN' ? (
                  <button type="button" className={quietBtn} onClick={() => deskService.setMode(chat.id, 'AI')}>Resume AI</button>
                ) : (
                  <button type="button" className={primaryBtn} onClick={() => deskService.setMode(chat.id, 'HUMAN')}>Take over chat</button>
                )}
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto">
                {chat.messages.map((m) => (
                  <div key={m.id} className="border border-[#2C2622] px-3 py-2">
                    <div className="text-[11px] text-[#8D8176] mb-1">
                      {m.sender === 'ai' ? 'AI' : m.sender === 'freelancer' ? 'You' : chat.party} · {ago(m.createdAt)}
                    </div>
                    <p className="text-[13px] text-[#E7DCCB] whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>
              {chat.mode === 'HUMAN' ? (
                <div className="mt-3 space-y-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} className={fieldCls} aria-label="Reply" placeholder="Reply as yourself" />
                  <button type="button" disabled={!draft.trim()} className={primaryBtn} onClick={() => post('freelancer', draft)}>Send</button>
                </div>
              ) : (
                <button type="button" className={`${quietBtn} mt-3`} onClick={() => deskService.draftAiReply(chat.id, session!.user.name)}>
                  Let AI reply
                </button>
              )}
            </>
          )}
        </div>

        <aside className="p-4 text-[13px]">
          {!chat && <p className="text-[#8D8176]">Client, template, and actions sit here.</p>}
          {chat && (
            <div className="space-y-4">
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">Client</div>
                <div className="mt-1">{chat.party}</div>
                <div className="text-[12px] text-[#8D8176]">{CHANNEL_WORD[chat.channel]}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#8D8176]">Template</div>
                <div className="mt-1">{templateName(chat.templateId)}</div>
                {chat.businessId && (
                  <Link to={`/f/outreach?lead=${chat.businessId}`} className="text-[12px] text-[#E7D5C3] mt-1 inline-block">
                    Linked demo
                  </Link>
                )}
              </div>
              <label className="block text-[12px] text-[#8D8176]">
                Quote (PKR)
                <input type="number" min={10000} step={1000} value={quote} onChange={(e) => setQuote(Number(e.target.value))} className={`${fieldCls} mt-1`} />
              </label>
              <div className="flex flex-col gap-2">
                <button type="button" className={quietBtn} onClick={sendQuote}>Send quote</button>
                <button type="button" disabled={busy || Boolean(chat.projectId)} className={primaryBtn} onClick={convert}>
                  {chat.projectId ? 'Already a project' : 'Convert to project'}
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

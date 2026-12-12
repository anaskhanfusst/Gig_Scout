import React, { useState } from 'react';
import { X, Send, Sparkles, ExternalLink, ShieldAlert } from 'lucide-react';
import { Business } from '../types.ts';

interface PitchModalProps {
  business: Business;
  onClose: () => void;
  onSendPitch: (businessId: string, subject: string, body: string) => void;
}

export const PitchModal: React.FC<PitchModalProps> = ({
  business,
  onClose,
  onSendPitch
}) => {
  const [subject, setSubject] = useState(
    business.pitch?.subject || `A website concept for ${business.name}`
  );
  const [body, setBody] = useState(
    business.pitch?.body ||
      `Hi,\n\nI came across ${business.name} on Google Maps and noticed there's no website, so I built you one: https://${business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.vercel.app\n\nIf you like the site, it's yours, on your own domain.\n\nAnd one more thing you can try right now: call our demo AI receptionist and it'll answer as ${business.name} when you can't get to the phone.\n\nSam · Gig Scout Digital Web Studio`
  );

  const handleSend = () => {
    onSendPitch(business.id, subject, body);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#181512] border border-[#3D3228] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-0">
        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-[#26211C] flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E07A5F] animate-pulse" />
              <h3 className="text-base font-bold text-[#F4EBD9] font-serif">
                Run Gig Scout wants to do something
              </h3>
            </div>
            <p className="text-xs text-[#8C7F73] mt-1">
              Send the pitch email to <span className="text-[#F4EBD9] font-semibold">{business.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#8C7F73] hover:text-[#F4EBD9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pitch Body & Subject */}
        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="text-[11px] font-mono text-[#8C7F73] block mb-1">
              Subject:
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#14110E] border border-[#2B241D] text-xs text-[#F4EBD9] focus:outline-none focus:border-[#E07A5F]"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-[#8C7F73] block mb-1">
              Message Body:
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={8}
              className="w-full p-3.5 rounded-lg bg-[#14110E] border border-[#2B241D] text-xs text-[#F4EBD9] font-sans leading-relaxed focus:outline-none focus:border-[#E07A5F]"
            />
          </div>

          <p className="text-[11px] text-[#8C7F73] italic">
            Controlled mode policy: In Autopilot mode, this email sends automatically without stopping for approval.
          </p>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-[#14110E] border-t border-[#26211C] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#221B16] text-[#8C7F73] hover:text-[#F4EBD9] text-xs font-medium transition-colors"
          >
            Don't allow
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSend}
              className="px-3.5 py-2 rounded-lg bg-[#261E18] text-[#C4B5A5] hover:text-[#F4EBD9] text-xs font-medium border border-[#3D3228] transition-colors"
            >
              Allow & don't ask again
            </button>
            <button
              onClick={handleSend}
              className="px-5 py-2 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-bold text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Allow & Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

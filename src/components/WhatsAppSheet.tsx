import { useEffect, useState } from 'react';
import { Check, CheckCheck, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { WhatsAppPayload } from '../types/gym';

interface WhatsAppSheetProps {
  payload: WhatsAppPayload | null;
  onClose: () => void;
  onSent?: (memberId: string) => void;
}

export function WhatsAppSheet({ payload, onClose, onSent }: WhatsAppSheetProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!payload) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [payload, onClose]);

  if (!payload) return null;

  const handleCopy = async (id: string, message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Fallback for restricted clipboard permissions
      const area = document.createElement('textarea');
      area.value = message;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopiedId(id);
        setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
      } finally {
        document.body.removeChild(area);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-inverse-surface/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] max-h-[85vh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-t-[24px] sm:rounded-[20px] p-5 flex flex-col gap-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden w-10 h-1 rounded-full bg-light-outline-variant mx-auto -mt-1" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="wa-sheet-title" className="font-headline text-[22px] leading-tight text-light-on-surface">
              {payload.title}
            </h2>
            {payload.subtitle && (
              <p className="text-[14px] text-light-on-surface-variant">{payload.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp preview"
            className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {payload.items.map((item) => {
            const isCopied = copiedId === item.memberId;
            return (
              <article
                key={item.memberId}
                className="bg-light-surface-container-low border border-light-outline-variant rounded-[14px] p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-[15px] font-semibold text-light-on-surface">{item.memberName}</span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {item.phone} · {item.plan} · {item.amount}
                    </span>
                  </div>
                  <span className="text-[12px] font-semibold text-light-on-surface-variant shrink-0">
                    {item.statusLabel}
                  </span>
                </div>

                {/* WhatsApp message bubble */}
                <div className="bg-light-secondary-container/60 border border-light-secondary/20 rounded-[12px] rounded-tl-[4px] p-3 flex flex-col gap-1.5">
                  <p className="text-[13.5px] leading-relaxed text-light-on-surface whitespace-pre-wrap">
                    {item.message}
                  </p>
                  <div className="flex items-center justify-end gap-1 text-light-on-secondary-container/80">
                    <span className="text-[11px] font-semibold">Ready</span>
                    <CheckCheck className="w-3.5 h-3.5 text-light-secondary" />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.memberId, item.message)}
                    className="flex-1 min-h-[42px] px-4 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container transition-colors whitespace-nowrap"
                  >
                    {isCopied ? <Check className="w-4 h-4 text-light-secondary" /> : <Copy className="w-4 h-4" />}
                    <span>{isCopied ? 'Copied' : 'Copy Text'}</span>
                  </button>

                  <a
                    href={item.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onSent?.(item.memberId)}
                    className="flex-1 min-h-[42px] px-4 rounded-full bg-light-secondary text-light-on-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

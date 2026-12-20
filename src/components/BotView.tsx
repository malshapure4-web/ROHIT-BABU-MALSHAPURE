import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  Calendar,
  Check,
  CheckCheck,
  Clock,
  Hand,
} from 'lucide-react';
import { BotSettings } from '../types/gym';
import { renderReminderMessage, renderWelcomeMessage } from '../utils/whatsapp';

interface BotViewProps {
  botSettings: BotSettings;
  botWelcomedTotal: number;
  activeRulesCount: number;
  onSaveGymPhone: (phone: string) => void;
  onSaveWelcomeTemplate: (tpl: string) => void;
  onSaveReminderTemplate: (tpl: string) => void;
  onToggleRule: (ruleId: string) => void;
}

export function BotView({
  botSettings,
  botWelcomedTotal,
  activeRulesCount,
  onSaveGymPhone,
  onSaveWelcomeTemplate,
  onSaveReminderTemplate,
  onToggleRule,
}: BotViewProps) {
  const [phoneDraft, setPhoneDraft] = useState(botSettings.gymPhone);
  const [welcomeDraft, setWelcomeDraft] = useState(botSettings.welcomeTemplate);
  const [reminderDraft, setReminderDraft] = useState(botSettings.reminderTemplate);
  const [activeTab, setActiveTab] = useState<'welcome' | 'reminder'>('welcome');

  useEffect(() => {
    setPhoneDraft(botSettings.gymPhone);
  }, [botSettings.gymPhone]);

  useEffect(() => {
    setWelcomeDraft(botSettings.welcomeTemplate);
  }, [botSettings.welcomeTemplate]);

  useEffect(() => {
    setReminderDraft(botSettings.reminderTemplate);
  }, [botSettings.reminderTemplate]);

  const welcomePreview = renderWelcomeMessage(welcomeDraft, 'Aarav', 'Quarterly', '₹4,200');
  const reminderPreview = renderReminderMessage(
    reminderDraft,
    'Aarav',
    'Quarterly',
    '₹4,200',
    '18 Dec'
  );

  const insertToken = (token: string) => {
    if (activeTab === 'welcome') {
      setWelcomeDraft((prev) => `${prev}${prev.endsWith(' ') || prev.length === 0 ? '' : ' '}${token}`);
    } else {
      setReminderDraft((prev) => `${prev}${prev.endsWith(' ') || prev.length === 0 ? '' : ' '}${token}`);
    }
  };

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
      {/* Left column: Hero Status + Auto-Reminder Timing */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {/* Hero Bot Status Card */}
        <section
          aria-label="WhatsApp Bot status"
          className="rounded-[16px] bg-gradient-to-br from-light-secondary to-light-on-secondary-container text-light-on-secondary p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold opacity-90">
                WhatsApp Business Bot
              </span>
              <h1 className="font-headline text-[28px] leading-tight">
                Auto-Pilot Active
              </h1>
            </div>
            <span
              role="status"
              className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-secondary-container text-[12px] font-semibold whitespace-nowrap shrink-0"
            >
              Phone Ready
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="tel"
              inputMode="tel"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              aria-label="Your Gym WhatsApp Number"
              className="flex-1 min-w-0 min-h-[42px] px-3 py-1.5 rounded-[12px] bg-light-surface-container-lowest/15 border border-light-on-secondary/25 font-mono text-[13px] text-light-on-secondary placeholder:text-light-on-secondary/70 focus:border-light-on-secondary focus:ring-2 focus:ring-light-on-secondary/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onSaveGymPhone(phoneDraft)}
              className="shrink-0 inline-flex items-center justify-center min-h-[42px] px-5 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-secondary-container text-[12px] font-semibold hover:opacity-90 transition-opacity"
            >
              Save
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-light-on-secondary/20">
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold tabular-nums">{botWelcomedTotal}</span>
              <span className="text-[12px] opacity-85">Welcomed</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold tabular-nums">98%</span>
              <span className="text-[12px] opacity-85">Delivered</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold tabular-nums">
                {activeRulesCount} {activeRulesCount === 1 ? 'Rule' : 'Rules'}
              </span>
              <span className="text-[12px] opacity-85">Scheduled</span>
            </div>
          </div>
        </section>

        {/* Auto-Reminder Timing */}
        <section
          aria-label="Reminder schedule"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-light-on-surface">
              Auto-Reminder Timing
            </h2>
            <span className="text-[12px] font-semibold text-light-secondary">
              {activeRulesCount} active
            </span>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {botSettings.rules.map((rule) => {
              const iconBg =
                rule.tone === 'secondary'
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : rule.tone === 'warning'
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-light-error-container text-light-on-error-container';

              return (
                <label
                  key={rule.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 ${iconBg}`}
                    >
                      {rule.icon === 'schedule' && <Clock className="w-4 h-4" aria-hidden="true" />}
                      {rule.icon === 'today' && <Calendar className="w-4 h-4" aria-hidden="true" />}
                      {rule.icon === 'important' && (
                        <AlertCircle className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[14px] text-light-on-surface font-medium truncate">
                        {rule.title}
                      </span>
                      <span className="text-[12px] font-semibold text-light-on-surface-variant">
                        {rule.subtitle}
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => onToggleRule(rule.id)}
                    className="w-5 h-5 rounded-[5px] accent-light-secondary border-light-outline cursor-pointer shrink-0"
                  />
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right column: Template Tabs, Bubble Preview & Editor */}
      <section className="lg:col-span-7 flex flex-col gap-4">
        <div
          role="tablist"
          aria-label="Message templates"
          className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant gap-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'welcome'}
            onClick={() => setActiveTab('welcome')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold transition-colors min-h-[42px] whitespace-nowrap ${
              activeTab === 'welcome'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <Hand className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Welcome</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'reminder'}
            onClick={() => setActiveTab('reminder')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-semibold transition-colors min-h-[42px] whitespace-nowrap ${
              activeTab === 'reminder'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Fee Reminder</span>
          </button>
        </div>

        {activeTab === 'welcome' ? (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-light-secondary">
                  Member Phone Preview
                </span>
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  WhatsApp Chat
                </span>
              </div>
              <div className="bg-light-secondary-container/60 border border-light-secondary/20 rounded-[14px] rounded-tl-[4px] p-3.5 flex flex-col gap-1.5">
                <p className="text-[14px] leading-[20px] text-light-on-surface text-pretty">
                  {welcomePreview}
                </p>
                <div className="flex items-center justify-end gap-1 text-light-on-secondary-container">
                  <span className="text-[11px] font-semibold opacity-80">10:02 AM</span>
                  <CheckCheck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  Edit Welcome Template
                </span>
                <span className="text-[12px] font-semibold text-light-secondary">
                  Sent on join
                </span>
              </div>
              <textarea
                rows={4}
                value={welcomeDraft}
                onChange={(e) => setWelcomeDraft(e.target.value)}
                aria-label="Welcome message template"
                className="w-full p-3 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-[14px] leading-relaxed text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['{{memberName}}', '{{plan}}', '{{amount}}'].map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertToken(token)}
                      className="px-2.5 py-1 rounded-[8px] border border-light-outline-variant bg-light-surface-container-low font-mono text-[12px] text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors"
                    >
                      {token}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onSaveWelcomeTemplate(welcomeDraft)}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Save Template</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-light-primary">
                  Member Phone Preview
                </span>
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  WhatsApp Chat
                </span>
              </div>
              <div className="bg-light-secondary-container/60 border border-light-secondary/20 rounded-[14px] rounded-tl-[4px] p-3.5 flex flex-col gap-1.5">
                <p className="text-[14px] leading-[20px] text-light-on-surface text-pretty">
                  {reminderPreview}
                </p>
                <div className="flex items-center justify-end gap-1 text-light-on-secondary-container">
                  <span className="text-[11px] font-semibold opacity-80">10:00 AM</span>
                  <CheckCheck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  Edit Payment Reminder
                </span>
                <span className="text-[12px] font-semibold text-light-primary">
                  Auto-scheduled
                </span>
              </div>
              <textarea
                rows={4}
                value={reminderDraft}
                onChange={(e) => setReminderDraft(e.target.value)}
                aria-label="Fee reminder template"
                className="w-full p-3 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-[14px] leading-relaxed text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['{{memberName}}', '{{plan}}', '{{amount}}', '{{dueDate}}'].map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertToken(token)}
                      className="px-2.5 py-1 rounded-[8px] border border-light-outline-variant bg-light-surface-container-low font-mono text-[12px] text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors"
                    >
                      {token}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onSaveReminderTemplate(reminderDraft)}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Save Template</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

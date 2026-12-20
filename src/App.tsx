import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Home,
  MessageCircle,
  UserPlus,
  Users,
} from 'lucide-react';
import { AddMemberView } from './components/AddMemberView';
import { BotView } from './components/BotView';
import { BrandIcon } from './components/BrandIcon';
import { HubView } from './components/HubView';
import { MembersView } from './components/MembersView';
import { WhatsAppSheet } from './components/WhatsAppSheet';
import { useGymStore } from './hooks/useGymStore';
import { AppView, FeePlanId, Member, WhatsAppPayload } from './types/gym';
import {
  buildWhatsAppUrl,
  formatINR,
  renderReceiptMessage,
  renderReminderMessage,
  renderWelcomeMessage,
} from './utils/whatsapp';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof Home }> = [
  { id: 'hub', label: 'Hub', icon: Home },
  { id: 'dashboard', label: 'Members', icon: Users },
  { id: 'add', label: 'Add', icon: UserPlus },
  { id: 'bot', label: 'Bot', icon: MessageCircle },
];

export default function App() {
  const {
    paidMembers,
    dueMembers,
    botSettings,
    stats,
    addMember,
    markMemberPaid,
    markMemberDue,
    deleteMember,
    recordReminderSent,
    updateGymPhone,
    updateWelcomeTemplate,
    updateReminderTemplate,
    toggleRule,
  } = useGymStore();

  const [activeView, setActiveView] = useState<AppView>('hub');
  const [membersTab, setMembersTab] = useState<'due' | 'paid'>('due');
  const [waPayload, setWaPayload] = useState<WhatsAppPayload | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const switchView = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo(0, 0);
  }, []);

  const openWelcomeForMember = useCallback(
    (member: Member) => {
      const amount = formatINR(member.fee);
      const message = renderWelcomeMessage(
        botSettings.welcomeTemplate,
        member.name,
        member.plan,
        amount
      );
      setWaPayload({
        mode: 'single',
        title: 'Send Welcome Message',
        subtitle: `Saved ${member.name}. Send their welcome note on WhatsApp.`,
        items: [
          {
            memberId: member.id,
            memberName: member.name,
            phone: member.phone,
            plan: member.plan,
            amount,
            statusLabel: 'New Member',
            message,
            waUrl: buildWhatsAppUrl(member.phone, message),
          },
        ],
      });
    },
    [botSettings.welcomeTemplate]
  );

  const handleRegisterMember = useCallback(
    (
      name: string,
      phone: string,
      plan: FeePlanId,
      paymentStatus: 'paid' | 'due_soon' = 'paid'
    ) => {
      const created = addMember(name, phone, plan, paymentStatus);
      setMembersTab(paymentStatus === 'paid' ? 'paid' : 'due');
      switchView('dashboard');
      openWelcomeForMember(created);
      showToast(`Saved ${created.name} — welcome ready`);
    },
    [addMember, openWelcomeForMember, showToast, switchView]
  );

  const handleSendReminder = useCallback(
    (member: Member) => {
      const amount = formatINR(member.fee);
      const message = renderReminderMessage(
        botSettings.reminderTemplate,
        member.name,
        member.plan,
        amount,
        member.dueDateText
      );
      setWaPayload({
        mode: 'single',
        title: 'Send Payment Reminder',
        subtitle: `Review and open WhatsApp for ${member.name}.`,
        items: [
          {
            memberId: member.id,
            memberName: member.name,
            phone: member.phone,
            plan: member.plan,
            amount,
            statusLabel: member.dueLabel,
            message,
            waUrl: buildWhatsAppUrl(member.phone, message),
          },
        ],
      });
    },
    [botSettings.reminderTemplate]
  );

  const handleSendBatchReminders = useCallback(() => {
    if (dueMembers.length === 0) return;
    setWaPayload({
      mode: 'batch',
      title: `Remind All Due (${dueMembers.length})`,
      subtitle: 'Tap Open WhatsApp on each member to send their fee reminder.',
      items: dueMembers.map((member) => {
        const amount = formatINR(member.fee);
        const message = renderReminderMessage(
          botSettings.reminderTemplate,
          member.name,
          member.plan,
          amount,
          member.dueDateText
        );
        return {
          memberId: member.id,
          memberName: member.name,
          phone: member.phone,
          plan: member.plan,
          amount,
          statusLabel: member.dueLabel,
          message,
          waUrl: buildWhatsAppUrl(member.phone, message),
        };
      }),
    });
  }, [botSettings.reminderTemplate, dueMembers]);

  const handleSendReceipt = useCallback((member: Member) => {
    const amount = formatINR(member.fee);
    const message = renderReceiptMessage(
      member.name,
      member.plan,
      amount,
      member.joinedText
    );
    setWaPayload({
      mode: 'single',
      title: 'Send Payment Receipt',
      subtitle: `Share receipt confirmation with ${member.name}.`,
      items: [
        {
          memberId: member.id,
          memberName: member.name,
          phone: member.phone,
          plan: member.plan,
          amount,
          statusLabel: 'Paid',
          message,
          waUrl: buildWhatsAppUrl(member.phone, message),
        },
      ],
    });
  }, []);

  const handleMarkPaid = useCallback(
    (member: Member) => {
      markMemberPaid(member.id);
      showToast(`Marked ${member.name} paid (${formatINR(member.fee)})`);
    },
    [markMemberPaid, showToast]
  );

  const handleMarkDue = useCallback(
    (member: Member) => {
      markMemberDue(member.id);
      showToast(`Moved ${member.name} back to Due`);
    },
    [markMemberDue, showToast]
  );

  const handleDeleteMember = useCallback(
    (member: Member) => {
      deleteMember(member.id);
      showToast(`Removed ${member.name}`);
    },
    [deleteMember, showToast]
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col pb-[76px] md:pb-10">
      {/* Shared App Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-[1180px] mx-auto px-4 md:px-6 h-[56px] md:h-[68px] flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => switchView('hub')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-[8px]"
          >
            <BrandIcon className="w-8 h-8 md:w-9 md:h-9" />
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold text-light-on-surface leading-tight">
                IronPulse Gym
              </span>
              <span className="text-[11px] font-semibold text-light-on-surface-variant md:hidden leading-tight">
                WhatsApp Bot Hub
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => switchView(item.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'dashboard' && stats.pendingCount > 0 && (
                    <span
                      className={`ml-0.5 text-[11px] tabular-nums ${
                        active ? 'text-light-on-primary/90' : 'text-light-primary'
                      }`}
                    >
                      ({stats.pendingCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status / Quick Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => switchView('bot')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[32px]"
            >
              <span>Bot Live</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 md:px-6 py-4 md:py-7">
        {activeView === 'hub' && (
          <HubView
            stats={stats}
            priorityMembers={dueMembers}
            onQuickAdd={(name, phone, plan) => handleRegisterMember(name, phone, plan, 'paid')}
            onSendReminder={handleSendReminder}
            onMarkPaid={handleMarkPaid}
            onViewAllMembers={() => {
              setMembersTab('due');
              switchView('dashboard');
            }}
          />
        )}

        {activeView === 'dashboard' && (
          <MembersView
            dueMembers={dueMembers}
            paidMembers={paidMembers}
            stats={stats}
            activeTab={membersTab}
            onTabChange={setMembersTab}
            onSendReminder={handleSendReminder}
            onSendBatchReminders={handleSendBatchReminders}
            onSendReceipt={handleSendReceipt}
            onMarkPaid={handleMarkPaid}
            onMarkDue={handleMarkDue}
            onDeleteMember={handleDeleteMember}
          />
        )}

        {activeView === 'add' && (
          <AddMemberView
            gymPhone={botSettings.gymPhone}
            welcomeTemplate={botSettings.welcomeTemplate}
            onRegisterMember={handleRegisterMember}
          />
        )}

        {activeView === 'bot' && (
          <BotView
            botSettings={botSettings}
            botWelcomedTotal={stats.botWelcomedTotal}
            activeRulesCount={stats.activeRulesCount}
            onSaveGymPhone={(phone) => {
              updateGymPhone(phone);
              showToast('Gym WhatsApp number saved!');
            }}
            onSaveWelcomeTemplate={(tpl) => {
              updateWelcomeTemplate(tpl);
              showToast('Welcome message template saved!');
            }}
            onSaveReminderTemplate={(tpl) => {
              updateReminderTemplate(tpl);
              showToast('Fee reminder template saved!');
            }}
            onToggleRule={(ruleId) => {
              toggleRule(ruleId);
              showToast('Reminder schedule updated');
            }}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[80px] md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-40 w-[calc(100%-32px)] max-w-[360px] px-4 py-3 rounded-[12px] bg-light-inverse-surface text-light-inverse-on-surface flex items-center gap-2.5 shadow-lg"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-dark-secondary shrink-0" aria-hidden="true" />
          <span className="text-[14px] font-medium truncate">{toastMessage}</span>
        </div>
      )}

      {/* Mobile 4-Tab Bottom Navigation (matches Stitch design) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => switchView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[48px] rounded-[12px] transition-colors ${
                active
                  ? 'bg-light-surface-container-low text-light-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={active ? 2.4 : 1.9}
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* WhatsApp Action Preview Sheet */}
      <WhatsAppSheet
        payload={waPayload}
        onClose={() => setWaPayload(null)}
        onSent={(memberId) => {
          recordReminderSent(memberId);
          showToast('WhatsApp link opened');
        }}
      />
    </div>
  );
}

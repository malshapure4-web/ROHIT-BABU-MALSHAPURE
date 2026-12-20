import { FormEvent, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { FEE_PLAN_LIST } from '../data/seedData';
import { FeePlanId, Member } from '../types/gym';
import { formatINR } from '../utils/whatsapp';

interface HubViewProps {
  stats: {
    totalCollected: number;
    totalDue: number;
    totalMembers: number;
    activeMembers: number;
    pendingCount: number;
    welcomesSent: number;
  };
  priorityMembers: Member[];
  onQuickAdd: (name: string, phone: string, plan: FeePlanId) => void;
  onSendReminder: (member: Member) => void;
  onMarkPaid: (member: Member) => void;
  onViewAllMembers: () => void;
}

export function HubView({
  stats,
  priorityMembers,
  onQuickAdd,
  onSendReminder,
  onMarkPaid,
  onViewAllMembers,
}: HubViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<FeePlanId>('Monthly');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedPhone) return;
    onQuickAdd(trimmedName, trimmedPhone, selectedPlan);
    setName('');
    setPhone('');
  };

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
      {/* Left / Main column on desktop: KPI summary + Priority Reminders */}
      <div className="flex flex-col gap-6 lg:col-span-7">
        {/* Total Collection & Total Amount Due Summary */}
        <section aria-label="Collection and due summary" className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 items-stretch">
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-1">
                <h2 className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface-variant">
                  Total Collection
                </h2>
                <Wallet className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-[22px] sm:text-[28px] leading-tight text-light-secondary tabular-nums">
                  {formatINR(stats.totalCollected)}
                </p>
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  Collected this month
                </span>
              </div>
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between gap-1">
                <h2 className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface-variant">
                  Total Amount Due
                </h2>
                <CreditCard className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
              </header>
              <div className="flex flex-col gap-1">
                <p className="font-headline text-[22px] sm:text-[28px] leading-tight text-light-primary tabular-nums">
                  {formatINR(stats.totalDue)}
                </p>
                <span className="text-[12px] font-semibold text-light-primary">
                  {stats.pendingCount} {stats.pendingCount === 1 ? 'member' : 'members'} pending
                </span>
              </div>
            </article>
          </div>

          <div className="grid grid-cols-2 gap-3 items-stretch">
            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  Total Members
                </span>
                <span className="text-[18px] font-semibold text-light-on-surface tabular-nums">
                  {stats.totalMembers}
                </span>
              </div>
              <Users className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            </article>

            <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-[12px] font-semibold text-light-on-surface-variant">
                  Active Members
                </span>
                <span className="text-[18px] font-semibold text-light-secondary tabular-nums">
                  {stats.activeMembers}
                </span>
              </div>
              <ShieldCheck className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
            </article>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-[12px] px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <CheckCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="text-[12px] font-semibold text-light-on-surface">
                <span className="tabular-nums">{stats.welcomesSent}</span> Welcomes Sent
              </span>
            </div>
            <span className="text-[12px] font-semibold text-light-secondary">
              This week via WA
            </span>
          </div>
        </section>

        {/* Quick Add on mobile stays right here between Summary and Reminders */}
        <div className="lg:hidden">
          <QuickAddCard
            name={name}
            phone={phone}
            selectedPlan={selectedPlan}
            onNameChange={setName}
            onPhoneChange={setPhone}
            onPlanChange={setSelectedPlan}
            onSubmit={handleSubmit}
          />
        </div>

        {/* Priority Payment Reminders */}
        <section aria-label="Priority payment reminders" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[18px] font-semibold text-light-on-surface">Payment Reminders</h2>
            <button
              type="button"
              onClick={onViewAllMembers}
              className="text-[13px] font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 min-h-[36px] px-1"
            >
              View all
            </button>
          </div>

          {priorityMembers.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-5 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-light-secondary shrink-0" />
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold text-light-on-surface">All fees collected</span>
                <span className="text-[13px] text-light-on-surface-variant">
                  No pending payment reminders right now.
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {priorityMembers.slice(0, 2).map((member) => {
                const badgeClass =
                  member.status === 'overdue'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-warning-container text-on-warning-container';

                return (
                  <article
                    key={member.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-3"
                  >
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1 min-w-0">
                        <h3 className="text-[16px] font-semibold text-light-on-surface truncate">
                          {member.name}
                        </h3>
                        <p className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                          {member.phone}
                        </p>
                      </div>
                      <span
                        role="status"
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 ${badgeClass}`}
                      >
                        {member.dueLabel}
                      </span>
                    </header>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant">
                      <span className="text-[14px] text-light-on-surface-variant">
                        {member.plan} · Due {member.dueDateText}
                      </span>
                      <span className="text-[16px] font-semibold text-light-on-surface tabular-nums">
                        {formatINR(member.fee)}
                      </span>
                    </div>

                    <footer className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onMarkPaid(member)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-4 h-4 text-light-secondary" />
                        <span>Mark Paid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendReminder(member)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{member.reminderSentCount > 0 ? 'Remind Again' : 'Send Reminder'}</span>
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right column on desktop: Quick Add Member card */}
      <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-[88px]">
        <QuickAddCard
          name={name}
          phone={phone}
          selectedPlan={selectedPlan}
          onNameChange={setName}
          onPhoneChange={setPhone}
          onPlanChange={setSelectedPlan}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

interface QuickAddCardProps {
  name: string;
  phone: string;
  selectedPlan: FeePlanId;
  onNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onPlanChange: (plan: FeePlanId) => void;
  onSubmit: (e: FormEvent) => void;
}

function QuickAddCard({
  name,
  phone,
  selectedPlan,
  onNameChange,
  onPhoneChange,
  onPlanChange,
  onSubmit,
}: QuickAddCardProps) {
  return (
    <section
      aria-label="Quick member registration"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-3.5"
    >
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-[22px] leading-[28px] text-light-on-surface">
          Quick Add Member
        </h1>
        <p className="text-[14px] text-light-on-surface-variant text-pretty">
          Sends an instant WhatsApp welcome message on save.
        </p>
      </header>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
            Member Name
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Rohan Deshmukh"
            className="w-full min-h-[44px] px-3 py-2 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
            WhatsApp Number
          </span>
          <div className="relative flex items-center">
            <MessageCircle
              aria-hidden="true"
              className="w-[18px] h-[18px] text-light-secondary absolute left-3 pointer-events-none"
            />
            <input
              type="tel"
              required
              inputMode="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="+91 98204 51290"
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
            />
          </div>
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
            Fee Plan
          </span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Quick fee plan">
            {FEE_PLAN_LIST.map((plan) => {
              const active = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onPlanChange(plan.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-[12px] transition-colors min-h-[56px] ${
                    active
                      ? 'border-2 border-light-primary bg-light-surface-container-low text-light-on-surface'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="text-[12px] font-semibold">{plan.id}</span>
                  <span
                    className={`text-[12px] font-semibold tabular-nums ${
                      active ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {plan.priceFormatted}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all"
        >
          <UserPlus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Add Member &amp; Send Welcome</span>
        </button>
      </form>
    </section>
  );
}

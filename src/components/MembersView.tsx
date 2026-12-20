import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { Member } from '../types/gym';
import { formatINR } from '../utils/whatsapp';

interface MembersViewProps {
  dueMembers: Member[];
  paidMembers: Member[];
  stats: {
    totalMembers: number;
    activeMembers: number;
    pendingCount: number;
    paidCount: number;
    totalCollected: number;
    totalDue: number;
    dueSoonAmount: number;
    overdueAmount: number;
  };
  activeTab: 'due' | 'paid';
  onTabChange: (tab: 'due' | 'paid') => void;
  onSendReminder: (member: Member) => void;
  onSendBatchReminders: () => void;
  onSendReceipt: (member: Member) => void;
  onMarkPaid: (member: Member) => void;
  onMarkDue: (member: Member) => void;
  onDeleteMember: (member: Member) => void;
}

export function MembersView({
  dueMembers,
  paidMembers,
  stats,
  activeTab,
  onTabChange,
  onSendReminder,
  onSendBatchReminders,
  onSendReceipt,
  onMarkPaid,
  onMarkDue,
  onDeleteMember,
}: MembersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dueMembers;
    return dueMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.plan.toLowerCase().includes(q)
    );
  }, [dueMembers, searchQuery]);

  const filteredPaid = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return paidMembers;
    return paidMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.plan.toLowerCase().includes(q)
    );
  }, [paidMembers, searchQuery]);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Batch Action */}
      <section className="flex flex-col gap-4">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] text-light-on-surface">
              Members &amp; Fees
            </h1>
            <p className="text-[14px] text-light-on-surface-variant">
              {stats.totalMembers} total · {stats.activeMembers} active · {stats.pendingCount} pending
            </p>
          </div>
          <button
            type="button"
            disabled={dueMembers.length === 0}
            onClick={onSendBatchReminders}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-light-secondary text-light-on-secondary text-[12px] font-semibold hover:opacity-90 disabled:opacity-45 transition-opacity whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Remind All Due</span>
          </button>
        </div>

        {/* Collection & Due Metrics */}
        <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-6 lg:gap-3">
          <div className="grid grid-cols-2 gap-2.5 lg:contents">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-3.5 flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Total Members
              </span>
              <span className="text-[18px] font-semibold text-light-on-surface tabular-nums">
                {stats.totalMembers}
              </span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-3.5 flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Active Members
              </span>
              <span className="text-[18px] font-semibold text-light-secondary tabular-nums">
                {stats.activeMembers}
              </span>
            </article>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:contents">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-3.5 flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Total Collection
              </span>
              <span className="text-[18px] font-semibold text-light-secondary tabular-nums">
                {formatINR(stats.totalCollected)}
              </span>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-3.5 flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Total Amount Due
              </span>
              <span className="text-[18px] font-semibold text-light-primary tabular-nums">
                {formatINR(stats.totalDue)}
              </span>
            </article>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:contents">
            <article className="bg-light-surface-container-low border border-light-outline-variant rounded-[12px] lg:rounded-[16px] px-3 py-2.5 lg:p-3.5 flex lg:flex-col items-center lg:items-start justify-between gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Due Soon
              </span>
              <span className="text-[12px] lg:text-[18px] font-semibold text-warning tabular-nums">
                {formatINR(stats.dueSoonAmount)}
              </span>
            </article>
            <article className="bg-light-surface-container-low border border-light-outline-variant rounded-[12px] lg:rounded-[16px] px-3 py-2.5 lg:p-3.5 flex lg:flex-col items-center lg:items-start justify-between gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Overdue
              </span>
              <span className="text-[12px] lg:text-[18px] font-semibold text-light-error tabular-nums">
                {formatINR(stats.overdueAmount)}
              </span>
            </article>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Search */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div
            role="tablist"
            aria-label="Member fee filter"
            className="inline-flex p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant gap-1 self-start"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'due'}
              onClick={() => onTabChange('due')}
              className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                activeTab === 'due'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Due &amp; Overdue ({dueMembers.length})
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'paid'}
              onClick={() => onTabChange('paid')}
              className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                activeTab === 'paid'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Paid ({paidMembers.length})
            </button>
          </div>

          <div className="relative w-full sm:max-w-[280px]">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, plan"
              aria-label="Search members"
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Due & Overdue Panel */}
        {activeTab === 'due' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredDue.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 text-center flex flex-col items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-light-secondary" />
                <p className="text-[15px] font-semibold text-light-on-surface">
                  {searchQuery ? 'No matching pending members' : 'All members are paid up'}
                </p>
                <p className="text-[13px] text-light-on-surface-variant">
                  {searchQuery
                    ? 'Try clearing your search filter.'
                    : 'Every tracked member fee is marked as paid.'}
                </p>
              </div>
            ) : (
              filteredDue.map((member) => {
                const badgeClass =
                  member.status === 'overdue'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-warning-container text-on-warning-container';

                return (
                  <article
                    key={member.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col justify-between gap-3"
                  >
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1 min-w-0">
                        <h2 className="text-[16px] font-semibold text-light-on-surface truncate">
                          {member.name}
                        </h2>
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

                    {member.reminderSentCount > 0 && member.lastRemindedAt && (
                      <p className="text-[12px] text-light-secondary font-medium">
                        Reminded {member.reminderSentCount}× · Last at {member.lastRemindedAt}
                      </p>
                    )}

                    <footer className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteMember(member)}
                        aria-label={`Remove ${member.name}`}
                        className="min-w-[38px] min-h-[38px] rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onMarkPaid(member)}
                          className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-light-secondary" />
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
                      </div>
                    </footer>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* Paid Panel */}
        {activeTab === 'paid' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredPaid.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 text-center flex flex-col items-center gap-2">
                <p className="text-[15px] font-semibold text-light-on-surface">
                  No paid members match your search
                </p>
              </div>
            ) : (
              filteredPaid.map((member) => (
                <article
                  key={member.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col justify-between gap-3"
                >
                  <header className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1 min-w-0">
                      <h2 className="text-[16px] font-semibold text-light-on-surface truncate">
                        {member.name}
                      </h2>
                      <p className="font-mono text-[13px] text-light-on-surface-variant tabular-nums">
                        {member.phone}
                      </p>
                    </div>
                    <span
                      role="status"
                      className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold whitespace-nowrap shrink-0"
                    >
                      {member.dueLabel}
                    </span>
                  </header>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant">
                    <span className="text-[14px] text-light-on-surface-variant">
                      {member.plan} Plan · {member.joinedText}
                    </span>
                    <span className="text-[16px] font-semibold text-light-on-surface tabular-nums">
                      {formatINR(member.fee)}
                    </span>
                  </div>

                  <footer className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onDeleteMember(member)}
                      aria-label={`Remove ${member.name}`}
                      className="min-w-[38px] min-h-[38px] rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onMarkDue(member)}
                        className="inline-flex items-center justify-center gap-1 min-h-[38px] px-3 py-1 rounded-full border border-light-outline-variant text-light-on-surface-variant text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Mark Due</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSendReceipt(member)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-secondary text-[12px] font-semibold hover:bg-light-surface-container transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Send Receipt</span>
                      </button>
                    </div>
                  </footer>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}

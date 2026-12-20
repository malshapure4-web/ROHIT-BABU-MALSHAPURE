import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BASE_HISTORICAL_ACTIVE_MEMBERS,
  BASE_HISTORICAL_BOT_WELCOMED,
  BASE_HISTORICAL_COLLECTED,
  BASE_HISTORICAL_TOTAL_MEMBERS,
  BASE_HISTORICAL_WELCOMES,
  DEFAULT_BOT_SETTINGS,
  FEE_PLANS,
  INITIAL_MEMBERS,
} from '../data/seedData';
import { BotSettings, FeePlanId, Member, MemberPaymentStatus } from '../types/gym';

const STORAGE_KEYS = {
  members: 'ironpulse_members_v1',
  botSettings: 'ironpulse_bot_settings_v1',
  extraWelcomes: 'ironpulse_extra_welcomes_v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures gracefully.
  }
}

export function useGymStore() {
  const [members, setMembers] = useState<Member[]>(() =>
    safeReadJson<Member[]>(STORAGE_KEYS.members, INITIAL_MEMBERS)
  );
  const [botSettings, setBotSettings] = useState<BotSettings>(() =>
    safeReadJson<BotSettings>(STORAGE_KEYS.botSettings, DEFAULT_BOT_SETTINGS)
  );
  const [extraWelcomes, setExtraWelcomes] = useState<number>(() =>
    safeReadJson<number>(STORAGE_KEYS.extraWelcomes, 0)
  );

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.members, members);
  }, [members]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.botSettings, botSettings);
  }, [botSettings]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.extraWelcomes, extraWelcomes);
  }, [extraWelcomes]);

  const paidMembers = useMemo(
    () => members.filter((m) => m.status === 'paid'),
    [members]
  );

  const dueMembers = useMemo(
    () =>
      members
        .filter((m) => m.status !== 'paid')
        .sort((a, b) => {
          const rank: Record<MemberPaymentStatus, number> = {
            overdue: 0,
            due_today: 1,
            due_soon: 2,
            paid: 3,
          };
          return rank[a.status] - rank[b.status];
        }),
    [members]
  );

  const stats = useMemo(() => {
    const paidSum = paidMembers.reduce((sum, m) => sum + m.fee, 0);
    const dueSum = dueMembers.reduce((sum, m) => sum + m.fee, 0);
    const overdueSum = dueMembers
      .filter((m) => m.status === 'overdue')
      .reduce((sum, m) => sum + m.fee, 0);
    const dueSoonSum = dueMembers
      .filter((m) => m.status === 'due_soon' || m.status === 'due_today')
      .reduce((sum, m) => sum + m.fee, 0);

    return {
      totalMembers: BASE_HISTORICAL_TOTAL_MEMBERS + members.length,
      activeMembers: BASE_HISTORICAL_ACTIVE_MEMBERS + paidMembers.length,
      pendingCount: dueMembers.length,
      paidCount: paidMembers.length,
      totalCollected: BASE_HISTORICAL_COLLECTED + paidSum,
      totalDue: dueSum,
      overdueAmount: overdueSum,
      dueSoonAmount: dueSoonSum,
      welcomesSent: BASE_HISTORICAL_WELCOMES + extraWelcomes,
      botWelcomedTotal: BASE_HISTORICAL_BOT_WELCOMED + extraWelcomes,
      activeRulesCount: botSettings.rules.filter((r) => r.enabled).length,
    };
  }, [members.length, paidMembers, dueMembers, extraWelcomes, botSettings.rules]);

  const addMember = useCallback(
    (name: string, phone: string, plan: FeePlanId, paymentStatus: 'paid' | 'due_soon' = 'paid'): Member => {
      const planConfig = FEE_PLANS[plan];
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      const newMember: Member = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim(),
        phone: phone.trim(),
        plan,
        fee: planConfig.price,
        status: paymentStatus,
        dueLabel: paymentStatus === 'paid' ? 'Paid · Welcome Sent' : 'Due Today',
        dueDateText: dateStr,
        joinedText: `Joined ${dateStr}`,
        welcomeSent: true,
        reminderSentCount: 0,
      };
      setMembers((prev) => [newMember, ...prev]);
      setExtraWelcomes((prev) => prev + 1);
      return newMember;
    },
    []
  );

  const markMemberPaid = useCallback((memberId: string) => {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status: 'paid',
              dueLabel: 'Paid · Receipt Ready',
              joinedText: `Paid ${today}`,
            }
          : m
      )
    );
  }, []);

  const markMemberDue = useCallback((memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status: 'due_today',
              dueLabel: 'Due Today',
            }
          : m
      )
    );
  }, []);

  const deleteMember = useCallback((memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  }, []);

  const recordReminderSent = useCallback((memberId: string) => {
    const timeLabel = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              reminderSentCount: m.reminderSentCount + 1,
              lastRemindedAt: timeLabel,
            }
          : m
      )
    );
  }, []);

  const updateGymPhone = useCallback((gymPhone: string) => {
    setBotSettings((prev) => ({
      ...prev,
      gymPhone: gymPhone.trim() || DEFAULT_BOT_SETTINGS.gymPhone,
    }));
  }, []);

  const updateWelcomeTemplate = useCallback((welcomeTemplate: string) => {
    setBotSettings((prev) => ({ ...prev, welcomeTemplate }));
  }, []);

  const updateReminderTemplate = useCallback((reminderTemplate: string) => {
    setBotSettings((prev) => ({ ...prev, reminderTemplate }));
  }, []);

  const toggleRule = useCallback((ruleId: string) => {
    setBotSettings((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  return {
    members,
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
  };
}

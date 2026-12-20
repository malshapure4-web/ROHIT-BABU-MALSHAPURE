export type AppView = 'hub' | 'dashboard' | 'add' | 'bot';

export type FeePlanId = 'Monthly' | 'Quarterly' | 'Yearly';

export type MemberPaymentStatus = 'paid' | 'due_soon' | 'due_today' | 'overdue';

export interface FeePlanConfig {
  id: FeePlanId;
  label: string;
  price: number;
  priceFormatted: string;
  cycleText: string;
  description: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  plan: FeePlanId;
  fee: number;
  status: MemberPaymentStatus;
  dueLabel: string;
  dueDateText: string;
  joinedText: string;
  welcomeSent: boolean;
  reminderSentCount: number;
  lastRemindedAt?: string;
}

export interface ReminderRule {
  id: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  tone: 'secondary' | 'warning' | 'error';
  icon: 'schedule' | 'today' | 'important';
}

export interface BotSettings {
  gymPhone: string;
  welcomeTemplate: string;
  reminderTemplate: string;
  rules: ReminderRule[];
}

export interface WhatsAppPayload {
  mode: 'single' | 'batch';
  title: string;
  subtitle?: string;
  items: Array<{
    memberId: string;
    memberName: string;
    phone: string;
    plan: FeePlanId;
    amount: string;
    statusLabel: string;
    message: string;
    waUrl: string;
  }>;
}

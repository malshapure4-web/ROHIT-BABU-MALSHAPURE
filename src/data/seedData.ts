import { BotSettings, FeePlanConfig, FeePlanId, Member } from '../types/gym';

export const FEE_PLANS: Record<FeePlanId, FeePlanConfig> = {
  Monthly: {
    id: 'Monthly',
    label: 'Monthly Plan',
    price: 1500,
    priceFormatted: '₹1,500',
    cycleText: '1 month',
    description: 'Billed every 30 days',
  },
  Quarterly: {
    id: 'Quarterly',
    label: 'Quarterly Plan',
    price: 4200,
    priceFormatted: '₹4,200',
    cycleText: '3 months',
    description: '3 months · Save ₹300',
  },
  Yearly: {
    id: 'Yearly',
    label: 'Yearly Plan',
    price: 14000,
    priceFormatted: '₹14,000',
    cycleText: '12 months',
    description: '12 months · Best value',
  },
};

export const FEE_PLAN_LIST: FeePlanConfig[] = [
  FEE_PLANS.Monthly,
  FEE_PLANS.Quarterly,
  FEE_PLANS.Yearly,
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm-aarav',
    name: 'Aarav Sharma',
    phone: '+91 98204 51290',
    plan: 'Quarterly',
    fee: 4200,
    status: 'overdue',
    dueLabel: 'Overdue 2d',
    dueDateText: '18 Dec',
    joinedText: 'Joined 18 Sep',
    welcomeSent: true,
    reminderSentCount: 0,
  },
  {
    id: 'm-priya',
    name: 'Priya Nair',
    phone: '+91 98112 77341',
    plan: 'Monthly',
    fee: 1500,
    status: 'due_soon',
    dueLabel: 'Due in 3d',
    dueDateText: '23 Dec',
    joinedText: 'Joined 23 Nov',
    welcomeSent: true,
    reminderSentCount: 0,
  },
  {
    id: 'm-kabir',
    name: 'Kabir Mehta',
    phone: '+91 97654 31029',
    plan: 'Yearly',
    fee: 14000,
    status: 'due_today',
    dueLabel: 'Due Today',
    dueDateText: '20 Dec',
    joinedText: 'Joined 20 Dec',
    welcomeSent: true,
    reminderSentCount: 0,
  },
  {
    id: 'm-sneha',
    name: 'Sneha Kulkarni',
    phone: '+91 98901 44512',
    plan: 'Yearly',
    fee: 14000,
    status: 'paid',
    dueLabel: 'Paid · Welcome Sent',
    dueDateText: '19 Dec',
    joinedText: 'Joined 19 Dec',
    welcomeSent: true,
    reminderSentCount: 0,
  },
  {
    id: 'm-vikram',
    name: 'Vikram Joshi',
    phone: '+91 99210 66823',
    plan: 'Monthly',
    fee: 1500,
    status: 'paid',
    dueLabel: 'Paid · Welcome Sent',
    dueDateText: '15 Dec',
    joinedText: 'Joined 15 Dec',
    welcomeSent: true,
    reminderSentCount: 0,
  },
];

// Historical gym totals excluding the 5 tracked cards above so KPI numbers
// start faithfully near the Stitch design and update dynamically with every action.
export const BASE_HISTORICAL_TOTAL_MEMBERS = 137;
export const BASE_HISTORICAL_ACTIVE_MEMBERS = 126;
export const BASE_HISTORICAL_COLLECTED = 126500;
export const BASE_HISTORICAL_WELCOMES = 14;
export const BASE_HISTORICAL_BOT_WELCOMED = 128;

export const DEFAULT_BOT_SETTINGS: BotSettings = {
  gymPhone: '+91 90040 67537',
  welcomeTemplate:
    'Welcome to IronPulse Gym, {{memberName}}! Your {{plan}} plan ({{amount}}) is now active. Reply HELP anytime for gym timings or your digital receipt.',
  reminderTemplate:
    'Hi {{memberName}}, friendly reminder that your {{plan}} gym fee of {{amount}} is due on {{dueDate}}. Pay at the front desk or via UPI to keep your access active.',
  rules: [
    {
      id: 'before-3d',
      title: '3 days before due date',
      subtitle: 'Gentle early nudge',
      enabled: true,
      tone: 'secondary',
      icon: 'schedule',
    },
    {
      id: 'due-day',
      title: 'On due date (10:00 AM)',
      subtitle: 'Includes UPI link',
      enabled: true,
      tone: 'warning',
      icon: 'today',
    },
    {
      id: 'after-2d',
      title: '2 days after due date',
      subtitle: 'Overdue follow-up',
      enabled: true,
      tone: 'error',
      icon: 'important',
    },
  ],
};

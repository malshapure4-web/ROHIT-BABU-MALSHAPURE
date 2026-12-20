import { FeePlanId } from '../types/gym';
import { FEE_PLANS } from '../data/seedData';

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatWaDigits(phone: string): string {
  let digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 10) {
    digits = '91' + digits;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = formatWaDigits(phone);
  if (!digits) return '#';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function renderWelcomeMessage(
  template: string,
  memberName: string,
  plan: FeePlanId,
  amountFormatted?: string
): string {
  const firstName = (memberName || 'Rohan').trim().split(/\s+/)[0] || 'Member';
  const amount = amountFormatted || FEE_PLANS[plan].priceFormatted;
  return template
    .replace(/\{\{memberName\}\}/g, firstName)
    .replace(/\{\{plan\}\}/g, plan)
    .replace(/\{\{amount\}\}/g, amount);
}

export function renderReminderMessage(
  template: string,
  memberName: string,
  plan: FeePlanId,
  amountFormatted: string,
  dueDateText: string
): string {
  return template
    .replace(/\{\{memberName\}\}/g, memberName)
    .replace(/\{\{plan\}\}/g, plan)
    .replace(/\{\{amount\}\}/g, amountFormatted)
    .replace(/\{\{dueDate\}\}/g, dueDateText);
}

export function renderReceiptMessage(
  memberName: string,
  plan: FeePlanId,
  amountFormatted: string,
  joinedText: string
): string {
  const firstName = (memberName || 'Member').trim().split(/\s+/)[0];
  return `Hi ${firstName}, we received your ${plan} gym fee payment of ${amountFormatted} (${joinedText}). Thank you for training with IronPulse Gym!`;
}

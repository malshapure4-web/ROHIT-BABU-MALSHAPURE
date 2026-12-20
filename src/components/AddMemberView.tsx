import { FormEvent, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { FEE_PLAN_LIST, FEE_PLANS } from '../data/seedData';
import { FeePlanId } from '../types/gym';
import { renderWelcomeMessage } from '../utils/whatsapp';

interface AddMemberViewProps {
  gymPhone: string;
  welcomeTemplate: string;
  onRegisterMember: (
    name: string,
    phone: string,
    plan: FeePlanId,
    paymentStatus: 'paid' | 'due_soon'
  ) => void;
}

export function AddMemberView({
  gymPhone,
  welcomeTemplate,
  onRegisterMember,
}: AddMemberViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<FeePlanId>('Monthly');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'due_soon'>('paid');

  const planConfig = FEE_PLANS[selectedPlan];
  const previewMessage = renderWelcomeMessage(
    welcomeTemplate,
    name.trim() || 'Rohan',
    selectedPlan,
    planConfig.priceFormatted
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedPhone) return;
    onRegisterMember(trimmedName, trimmedPhone, selectedPlan, paymentStatus);
    setName('');
    setPhone('');
  };

  return (
    <div className="flex flex-col gap-6 max-w-[920px] mx-auto w-full">
      <section className="flex flex-col gap-1">
        <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] text-light-on-surface">
          New Member Intake
        </h1>
        <p className="text-[14px] text-light-on-surface-variant">
          Register a member and send their WhatsApp welcome message immediately.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-start">
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Contact Fields */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
                Member Full Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Deshmukh"
                className="w-full min-h-[48px] px-4 py-2.5 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-[16px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
                WhatsApp Number
              </span>
              <div className="relative flex items-center">
                <MessageCircle
                  aria-hidden="true"
                  className="w-5 h-5 text-light-secondary absolute left-4 pointer-events-none"
                />
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98204 51290"
                  className="w-full min-h-[48px] pl-12 pr-4 py-2.5 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
                />
              </div>
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Receives welcome greeting &amp; fee reminders
              </span>
            </label>

            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[12px] font-semibold tracking-[0.2px] text-light-on-surface">
                Initial Fee Status
              </span>
              <div className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant gap-1">
                <button
                  type="button"
                  onClick={() => setPaymentStatus('paid')}
                  className={`min-h-[38px] rounded-full text-[12px] font-semibold transition-colors ${
                    paymentStatus === 'paid'
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Paid Today
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentStatus('due_soon')}
                  className={`min-h-[38px] rounded-full text-[12px] font-semibold transition-colors ${
                    paymentStatus === 'due_soon'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Add as Fee Due
                </button>
              </div>
            </div>
          </div>

          {/* Fee Plan Cards */}
          <section aria-label="Choose fee plan" className="flex flex-col gap-2.5">
            <h2 className="text-[16px] font-semibold text-light-on-surface">Select Fee Plan</h2>
            <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Fee billing cycle">
              {FEE_PLAN_LIST.map((plan) => {
                const active = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`w-full text-left rounded-[16px] p-4 flex items-center justify-between gap-4 transition-colors ${
                      active
                        ? 'bg-light-surface-container-low border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[16px] font-semibold text-light-on-surface">
                        {plan.label}
                      </span>
                      <span className="text-[14px] text-light-on-surface-variant">
                        {plan.description}
                      </span>
                    </div>
                    <span
                      className={`text-[18px] font-semibold tabular-nums shrink-0 ${
                        active ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                    >
                      {plan.priceFormatted}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Live Preview & Submit */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-[88px]">
          <section
            aria-label="Welcome message preview"
            className="bg-light-surface-container-low border border-light-outline-variant rounded-[16px] p-4 sm:p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-light-secondary">
                WhatsApp Welcome Preview
              </span>
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Auto-sent on join
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[12px] p-3.5 flex flex-col gap-2">
              <p className="text-[14px] leading-[20px] text-light-on-surface text-pretty">
                {previewMessage}
              </p>
              <span className="text-[12px] font-semibold text-light-on-surface-variant self-end font-mono tabular-nums">
                From {gymPhone}
              </span>
            </div>
          </section>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-all"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
            <span>Register &amp; Send Welcome</span>
          </button>
        </div>
      </form>
    </div>
  );
}

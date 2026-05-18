import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Starter',
    price: '0',
    description: 'Perfect for individuals and small side projects.',
    features: [
      'Up to 3 projects',
      '5 team members',
      'Basic analytics',
      'Email support',
    ],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '19',
    description: 'For growing teams that need more power and flexibility.',
    features: [
      'Unlimited projects',
      '25 team members',
      'Advanced analytics',
      'Priority support',
      'Custom workflows',
      'API access',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: '49',
    description: 'For organizations that need security and scale.',
    features: [
      'Unlimited everything',
      'Unlimited members',
      'Custom analytics',
      'Dedicated support',
      'SSO & SAML',
      'SLA guarantee',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

interface PricingProps {
  onPlanSelect: () => void;
}

export default function Pricing({ onPlanSelect }: PricingProps) {
  return (
    <section id="pricing" className="py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-sm font-semibold text-brand-600 tracking-wide uppercase">Pricing</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            No hidden fees. No surprises. Pick a plan that fits your team.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-8 ${
                plan.highlighted
                  ? 'bg-brand-600 text-white shadow-xl shadow-brand-600/25 scale-105'
                  : 'bg-white border border-gray-200'
              }`}
            >
              <h3 className={`text-lg font-semibold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                {plan.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`text-4xl font-bold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                  ${plan.price}
                </span>
                <span className={`text-sm ${plan.highlighted ? 'text-brand-200' : 'text-gray-500'}`}>
                  /month
                </span>
              </div>
              <p className={`mt-3 text-sm ${plan.highlighted ? 'text-brand-100' : 'text-gray-600'}`}>
                {plan.description}
              </p>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-brand-200' : 'text-emerald-500'}`} />
                    <span className={plan.highlighted ? 'text-brand-50' : 'text-gray-700'}>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={onPlanSelect}
                className={`mt-8 w-full py-3 rounded-lg font-medium text-sm transition-all ${
                  plan.highlighted
                    ? 'bg-white text-brand-600 hover:bg-brand-50'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

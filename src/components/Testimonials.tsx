import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Engineering Lead, Vercel',
    quote: 'Flowboard transformed how our team collaborates. We shipped 40% faster in the first quarter.',
    avatar: 'SC',
  },
  {
    name: 'Marcus Johnson',
    role: 'Product Manager, Stripe',
    quote: 'The analytics alone are worth it. We finally have visibility into where our bottlenecks are.',
    avatar: 'MJ',
  },
  {
    name: 'Elena Rodriguez',
    role: 'CTO, Linear',
    quote: 'We evaluated every tool on the market. Flowboard is the only one that actually feels modern.',
    avatar: 'ER',
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-sm font-semibold text-brand-600 tracking-wide uppercase">Testimonials</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Loved by teams everywhere
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.name} className="p-6 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-sm font-semibold text-brand-700">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

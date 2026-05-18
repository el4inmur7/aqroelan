import { ShoppingBag, ShoppingCart, Tractor, Sprout, Users, TrendingUp, ArrowRight } from 'lucide-react';

const stats = [
  { icon: Sprout,     label: 'Aktiv elan',            value: '2,400+', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
  { icon: Users,      label: 'Qeydiyyatlı istifadəçi', value: '8,000+', iconBg: 'bg-blue-100',    iconColor: 'text-blue-600'    },
  { icon: TrendingUp, label: 'Aylıq əməliyyat',         value: '₼1.2M+', iconBg: 'bg-orange-100',  iconColor: 'text-orange-500'  },
];

const ctas = [
  {
    label: 'Elan Yerləşdir',
    sub: 'Satış & icarə',
    Icon: ShoppingBag,
    cls: 'bg-[#22c55e] hover:bg-[#16a34a] shadow-emerald-500/25',
    key: 'sell' as const,
  },
  {
    label: 'Tələbat Elanları',
    sub: 'Almaq istəyirəm',
    Icon: ShoppingCart,
    cls: 'bg-[#3b82f6] hover:bg-[#2563eb] shadow-blue-500/25',
    key: 'request' as const,
  },
  {
    label: 'Texnika İcarəsi',
    sub: 'Ver / götür',
    Icon: Tractor,
    cls: 'bg-[#f97316] hover:bg-[#ea6c0a] shadow-orange-500/25',
    key: 'rental' as const,
  },
] as const;

interface HeroProps {
  onSell: () => void;
  onRequest: () => void;
  onRental: () => void;
}

export default function Hero({ onSell, onRequest, onRental }: HeroProps) {
  const handlers = { sell: onSell, request: onRequest, rental: onRental };

  return (
    <section className="relative pt-24 pb-12 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/70 to-white" />
      <div className="absolute top-0 right-0 w-[560px] h-[560px] bg-emerald-100/20 rounded-full translate-x-1/3 -translate-y-1/4 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-100/15 rounded-full -translate-x-1/3 translate-y-1/4 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">

          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-emerald-700">Azərbaycanın aqrar platforması</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-[1.1]">
            Azərbaycanın<br />
            <span className="text-emerald-600">Aqrar Ticarət Mərkəzi</span>
          </h1>

          <p className="mt-4 text-base text-gray-600 max-w-xl mx-auto leading-relaxed">
            Heyvandarlıq, tədarük və aqrar texnika icarəsi üçün vahid platforma
          </p>

          {/* Three CTA buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch justify-center gap-3">
            {ctas.map(({ label, sub, Icon, cls, key }) => (
              <button
                key={key}
                onClick={handlers[key]}
                className={`group flex items-center justify-center gap-3 text-white font-semibold px-6 py-3.5 rounded-xl transition-all hover:shadow-lg active:scale-[0.98] ${cls}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-left">
                  <span className="block text-sm font-bold leading-tight">{label}</span>
                  <span className="block text-[11px] font-normal opacity-80 leading-tight">{sub}</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>

          <div className="mt-4">
            <a href="#listings" className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors">
              Bütün elanlara bax
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-3 gap-4 max-w-lg mx-auto">
          {stats.map(({ icon: Icon, label, value, iconBg, iconColor }) => (
            <div key={label} className="text-center">
              <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 leading-snug mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

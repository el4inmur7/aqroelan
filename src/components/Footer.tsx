import { Sprout, Mail } from 'lucide-react';

interface Props {
  onTerms: () => void;
  onPrivacy: () => void;
}

export default function Footer({ onTerms, onPrivacy }: Props) {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <a href="#" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Aqro<span className="text-emerald-400">Elan</span>
              </span>
            </a>
            <p className="mt-3 text-sm leading-relaxed">
              Azərbaycanın kənd təsərrüfatı elanları platforması. Fermerdən birbaşa istehlakçıya.
            </p>
            <div className="mt-4 space-y-1.5">
              <a href="mailto:info@aqroelan.az" className="flex items-center gap-2 text-sm hover:text-white transition-colors">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                info@aqroelan.az
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Marketplace</h4>
            <ul className="space-y-2">
              <li><a href="#listings" className="text-sm hover:text-white transition-colors">Son elanlar</a></li>
              <li><a href="#" className="text-sm hover:text-white transition-colors">Elan yerləşdir</a></li>
              <li><a href="#listings" className="text-sm hover:text-white transition-colors">Kateqoriyalar</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Məlumat</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm hover:text-white transition-colors">Haqqımızda</a></li>
              <li><a href="#contact" className="text-sm hover:text-white transition-colors">Əlaqə</a></li>
              <li><a href="#faq" className="text-sm hover:text-white transition-colors">Tez-tez verilən suallar</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Hüquqi</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onPrivacy} className="text-sm hover:text-white transition-colors text-left">
                  Məxfilik siyasəti
                </button>
              </li>
              <li>
                <button onClick={onTerms} className="text-sm hover:text-white transition-colors text-left">
                  İstifadə şərtləri
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm">&copy; {new Date().getFullYear()} AqroElan. Bütün hüquqlar qorunur.</p>
          <p className="text-xs text-gray-600">AqroElan.az — Azərbaycan Respublikası</p>
        </div>
      </div>
    </footer>
  );
}

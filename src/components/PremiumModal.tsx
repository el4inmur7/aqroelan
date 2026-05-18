import { useState } from 'react';
import { X, Crown, CheckCircle, AlertCircle, Loader2, Star, TrendingUp, Zap, Percent } from 'lucide-react';
import { purchaseSubscription } from '../lib/ads';

interface Props {
  price: number;
  currentBalance: number;
  isPremium: boolean;
  premiumUntil: string | null;
  onClose: () => void;
  onSuccess: (newBalance: number) => void;
  onTopUp: () => void;
}

const PERKS = [
  { Icon: Percent,    text: '50% endirim — VIP Et və Qabağa Çək xidmətlərində' },
  { Icon: Star,       text: 'Qızıl "Premium" nişanı — elanlarınızda və profilinizdə' },
  { Icon: TrendingUp, text: 'Prioritet görünüş — elanlarınız daha yuxarıda' },
  { Icon: Zap,        text: 'Limitsiz pulsuz yeniləmə hüququ' },
];

export default function PremiumModal({
  price, currentBalance, isPremium, premiumUntil,
  onClose, onSuccess, onTopUp,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const canAfford = currentBalance >= price;

  async function handlePurchase() {
    setError('');
    setLoading(true);
    try {
      const newBalance = await purchaseSubscription(price);
      onSuccess(newBalance);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Gold header */}
        <div className="bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-5 relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 text-amber-900/60 hover:text-amber-900 hover:bg-amber-400/40 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shadow">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white leading-tight">Premium Üzvlük</h2>
              <p className="text-amber-100 text-sm font-medium">Aylıq abunəlik · {price.toFixed(2)} ₼</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">

          {done ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-lg font-black text-gray-900 mb-1">Təbriklər!</h3>
              <p className="text-gray-500 text-sm mb-1">Premium üzvlüyünüz aktivləşdirildi.</p>
              {premiumUntil && (
                <p className="text-xs text-amber-600 font-semibold">
                  Bitmə tarixi: {new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('az-AZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              )}
              <button
                onClick={onClose}
                className="mt-6 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-colors"
              >
                Bağla
              </button>
            </div>
          ) : (
            <>
              {/* Current status */}
              {isPremium && premiumUntil && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                  <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Premium aktivdir — bitmə tarixi: <strong>{new Date(premiumUntil).toLocaleDateString('az-AZ')}</strong>. Uzatmaq üçün yenidən əlavə edə bilərsiniz.</span>
                </div>
              )}

              {/* Perks list */}
              <ul className="space-y-3">
                {PERKS.map(({ Icon, text }, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <span className="text-sm text-gray-700 leading-snug">{text}</span>
                  </li>
                ))}
              </ul>

              {/* Balance check */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm border border-gray-200">
                <span className="text-gray-600 font-medium">Cari balans:</span>
                <span className={`font-bold ${canAfford ? 'text-emerald-700' : 'text-red-600'}`}>
                  {currentBalance.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
                </span>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              {canAfford ? (
                <button
                  onClick={handlePurchase}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 disabled:opacity-70 text-white font-black rounded-xl transition-all shadow-md shadow-amber-200 text-sm"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
                  {loading ? 'Aktivləşdirilir...' : `Premium-a Keç · ${price.toFixed(2)} ₼`}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Balansınız kifayət deyil. Davam etmək üçün{' '}
                    <strong>{(price - currentBalance).toFixed(2)} ₼</strong> artırın.
                  </div>
                  <button
                    onClick={() => { onClose(); onTopUp(); }}
                    className="w-full py-2.5 border-2 border-amber-400 text-amber-700 font-bold rounded-xl hover:bg-amber-50 transition-colors text-sm"
                  >
                    Balansı Artır
                  </button>
                </div>
              )}

              <p className="text-center text-xs text-gray-400">
                Abunəlik avtomatik yenilənmir. 30 gün sonra bitir.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

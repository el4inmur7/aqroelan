import { useState, useEffect, useCallback } from 'react';
import {
  getMyAds, deleteMyAd, bumpMyAd, updateMyAd, getCategories,
  getPricingConfig, purchasePromotion,
  type Ad, type AdStatus, type AdType, type PricingConfig, CATEGORIES,
} from '../lib/ads';
import {
  ArrowLeft, Loader2, Trash2, Pencil, TrendingUp, CheckCircle,
  Clock, XCircle, ImageOff, Star, X, Save, Plus, AlertCircle, Zap,
  ShoppingBag, ShoppingCart, Tractor, Wallet, Crown,
} from 'lucide-react';

const TYPE_BADGE: Record<AdType, { label: string; Icon: React.ElementType; cls: string }> = {
  sale:    { label: 'Satılır', Icon: ShoppingBag,  cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  request: { label: 'Alınır',  Icon: ShoppingCart, cls: 'bg-blue-50 text-blue-700 border-blue-200'          },
  rental:  { label: 'İcarə',   Icon: Tractor,      cls: 'bg-orange-50 text-orange-700 border-orange-200'    },
};

const LOCATIONS = [
  'Bakı', 'Sumqayıt', 'Gəncə', 'Lənkəran', 'Şirvan', 'Naxçıvan',
  'Mingəçevir', 'Naftalan', 'Şuşa', 'Xankəndi',
  'Abşeron', 'Ağcabədi', 'Ağdam', 'Ağdaş', 'Ağstafa', 'Ağsu',
  'Astara', 'Balakən', 'Bərdə', 'Beyləqan', 'Biləsuvar', 'Cəbrayıl',
  'Cəlilabad', 'Daşkəsən', 'Füzuli', 'Gədəbəy', 'Goranboy', 'Göyçay',
  'Göygöl', 'Hacıqabul', 'İmişli', 'İsmayıllı', 'Kəlbəcər', 'Kürdəmir',
  'Laçın', 'Lerik', 'Masallı', 'Neftçala', 'Oğuz', 'Qax', 'Qazax',
  'Qəbələ', 'Qobustan', 'Quba', 'Qubadlı', 'Qusar', 'Saatlı', 'Sabirabad',
  'Salyan', 'Şamaxı', 'Şəki', 'Şəmkir', 'Samux', 'Siyəzən',
  'Tərtər', 'Tovuz', 'Ucar', 'Xaçmaz', 'Xızı', 'Xocavənd', 'Yardımlı',
  'Zaqatala', 'Zəngilan', 'Zərdab',
];

type TabFilter = 'all' | AdStatus;

interface EditState {
  title: string;
  description: string;
  category: string;
  price: string;
  location: string;
  phone: string;
}

interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface Props {
  onBack: () => void;
  onAddListing: () => void;
  onBalanceChange: (balance: number) => void;
  currentBalance: number;
  onTopUp: () => void;
  onPremium: () => void;
  isPremium: boolean;
}

function StatusBadge({ status }: { status: AdStatus }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle className="w-3 h-3" /> Təsdiqlənib
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
        <XCircle className="w-3 h-3" /> Rədd edilib
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" /> Gözləyir
    </span>
  );
}

export default function MyAds({ onBack, onAddListing, onBalanceChange, currentBalance, onTopUp, onPremium, isPremium }: Props) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditState | null>(null);
  const [bumpSuccess, setBumpSuccess] = useState<string | null>(null);
  const [vipSuccess, setVipSuccess] = useState<string | null>(null);
  const [tab, setTab] = useState<TabFilter>('all');
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [pricing, setPricing] = useState<PricingConfig | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: Toast['type'], message: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  useEffect(() => {
    getMyAds()
      .then(setAds)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    getCategories().then(setExtraCategories).catch(() => {});
    getPricingConfig().then(setPricing).catch(() => {});
  }, []);

  const allCategories = [
    ...CATEGORIES,
    ...extraCategories.filter((c) => !CATEGORIES.includes(c)),
  ];

  const counts = {
    all: ads.length,
    pending: ads.filter((a) => a.status === 'pending').length,
    approved: ads.filter((a) => a.status === 'approved').length,
    rejected: ads.filter((a) => a.status === 'rejected').length,
  };

  const filtered = tab === 'all' ? ads : ads.filter((a) => a.status === tab);

  function startEdit(ad: Ad) {
    setEditingId(ad.id);
    setEditState({
      title: ad.title,
      description: ad.description,
      category: ad.category,
      price: String(ad.price),
      location: ad.location,
      phone: ad.phone,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditState(null);
  }

  async function handleSaveEdit(id: string) {
    if (!editState) return;
    setBusy(id + '-edit');
    setError('');
    try {
      await updateMyAd(id, {
        title: editState.title,
        description: editState.description,
        category: editState.category,
        price: parseFloat(editState.price) || 0,
        location: editState.location,
        phone: editState.phone,
      });
      setAds((prev) => prev.map((a) => a.id === id ? {
        ...a,
        title: editState.title,
        description: editState.description,
        category: editState.category,
        price: parseFloat(editState.price) || 0,
        location: editState.location,
        phone: editState.phone,
      } : a));
      cancelEdit();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Bu elanı silmək istədiyinizdən əminsiniz?')) return;
    setBusy(id + '-delete');
    setError('');
    try {
      await deleteMyAd(id);
      setAds((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function handleFreeBump(id: string) {
    setBusy(id + '-bump');
    setError('');
    try {
      await bumpMyAd(id);
      const now = new Date().toISOString();
      setAds((prev) => prev.map((a) => a.id === id ? { ...a, created_at: now } : a));
      setBumpSuccess(id);
      setTimeout(() => setBumpSuccess(null), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function handlePurchasePromotion(id: string, type: 'vip' | 'bump') {
    if (!pricing) return;
    const basePrice = type === 'vip' ? pricing.vip_daily_price : pricing.announcement_bump_price;
    // Premium members get 50% discount
    const price = isPremium ? parseFloat((basePrice * 0.5).toFixed(2)) : basePrice;

    if (currentBalance < price) {
      addToast('error', 'Balansınızda kifayət qədər vəsait yoxdur. Lütfən, balansınızı artırın.');
      return;
    }

    setBusy(id + '-' + type);
    try {
      const newBalance = await purchasePromotion(id, type, price);
      onBalanceChange(newBalance);
      const now = new Date().toISOString();
      if (type === 'vip') {
        setAds((prev) => prev.map((a) => a.id === id ? { ...a, is_vip: true } : a));
        setVipSuccess(id);
        setTimeout(() => setVipSuccess(null), 2500);
        addToast('success', `VIP aktivləşdi! Balansdan ${price.toFixed(2)} ₼ çıxıldı.${isPremium ? ' (50% endirim tətbiq edildi)' : ''}`);
      } else {
        setAds((prev) => prev.map((a) => a.id === id ? { ...a, created_at: now } : a));
        setBumpSuccess(id);
        setTimeout(() => setBumpSuccess(null), 2500);
        addToast('success', `Elan qabağa çəkildi! Balansdan ${price.toFixed(2)} ₼ çıxıldı.${isPremium ? ' (50% endirim)' : ''}`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      addToast('error', msg);
    } finally {
      setBusy(null);
    }
  }

  const tabs: { key: TabFilter; label: string }[] = [
    { key: 'all',      label: 'Hamısı' },
    { key: 'pending',  label: 'Gözləyən' },
    { key: 'approved', label: 'Təsdiqlənmiş' },
    { key: 'rejected', label: 'Rədd edilmiş' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium animate-in slide-in-from-right-4 ${
              t.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {t.type === 'success'
              ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
              : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-emerald-700 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Ana səhifə</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900 text-sm">Mənim Elanlarım</span>
            {isPremium && (
              <span className="hidden sm:flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide shadow-sm">
                <Crown className="w-2.5 h-2.5" /> Premium
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {/* Premium upgrade or badge */}
            {!isPremium && (
              <button
                onClick={onPremium}
                className="hidden sm:flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <Crown className="w-3 h-3" /> Premium
              </button>
            )}
            {/* Wallet balance chip */}
            <div className="hidden sm:flex items-center rounded-lg overflow-hidden border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-700">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5">
                <Wallet className="w-3.5 h-3.5" />
                {currentBalance.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
              </div>
              <button
                onClick={onTopUp}
                className="flex items-center gap-0.5 px-2 py-1.5 text-white bg-emerald-600 hover:bg-emerald-700 transition-colors border-l border-emerald-500"
              >
                <Plus className="w-3 h-3" /> Artır
              </button>
            </div>
            <button
              onClick={onAddListing}
              className="flex items-center gap-1.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Yeni elan</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">

        {/* Error banner */}
        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="shrink-0 text-red-400 hover:text-red-600 font-bold">✕</button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          </div>
        )}

        {/* Empty (no ads at all) */}
        {!loading && ads.length === 0 && (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Plus className="w-7 h-7 text-emerald-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Hələ elan yerləşdirməmisiniz</h3>
            <p className="text-sm text-gray-500 mb-6">İlk elanınızı yerləşdirin, minlərlə alıcıya çatın.</p>
            <button
              onClick={onAddListing}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-6 py-2.5 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" /> Elan yerləşdir
            </button>
          </div>
        )}

        {!loading && ads.length > 0 && (
          <>
            {/* Stat summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[
                { key: 'all',      label: 'Cəmi',      color: 'text-gray-900',    bg: 'bg-white' },
                { key: 'pending',  label: 'Gözləyən',  color: 'text-amber-700',   bg: 'bg-amber-50' },
                { key: 'approved', label: 'Canlı',     color: 'text-emerald-700', bg: 'bg-emerald-50' },
                { key: 'rejected', label: 'Rədd',      color: 'text-red-700',     bg: 'bg-red-50' },
              ].map(({ key, label, color, bg }) => (
                <button
                  key={key}
                  onClick={() => setTab(key as TabFilter)}
                  className={`${bg} rounded-xl border p-3 text-left transition-all ${
                    tab === key ? 'ring-2 ring-emerald-500 border-transparent' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className={`text-xl font-bold ${color}`}>{counts[key as keyof typeof counts]}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </button>
              ))}
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-5 overflow-x-auto">
              {tabs.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex-1 min-w-max px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    tab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {label}
                  {counts[key as keyof typeof counts] > 0 && (
                    <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                      tab === key ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                    }`}>
                      {counts[key as keyof typeof counts]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Empty filtered state */}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-sm">Bu filterdə elan yoxdur.</p>
              </div>
            )}

            {/* Ad list */}
            <div className="space-y-3">
              {filtered.map((ad) => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  busy={busy}
                  editingId={editingId}
                  editState={editState}
                  bumpSuccess={bumpSuccess}
                  vipSuccess={vipSuccess}
                  allCategories={allCategories}
                  pricing={pricing}
                  currentBalance={currentBalance}
                  isPremium={isPremium}
                  onEdit={startEdit}
                  onCancelEdit={cancelEdit}
                  onSaveEdit={handleSaveEdit}
                  onEditChange={(field, value) => setEditState((s) => s ? { ...s, [field]: value } : s)}
                  onFreeBump={handleFreeBump}
                  onPurchasePromotion={handlePurchasePromotion}
                  onDelete={handleDelete}
                  onTopUp={onTopUp}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface CardProps {
  ad: Ad;
  busy: string | null;
  editingId: string | null;
  editState: EditState | null;
  bumpSuccess: string | null;
  vipSuccess: string | null;
  allCategories: string[];
  pricing: PricingConfig | null;
  currentBalance: number;
  isPremium: boolean;
  onEdit: (ad: Ad) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string) => void;
  onEditChange: (field: keyof EditState, value: string) => void;
  onFreeBump: (id: string) => void;
  onPurchasePromotion: (id: string, type: 'vip' | 'bump') => void;
  onDelete: (id: string) => void;
  onTopUp: () => void;
}

function AdCard({
  ad, busy, editingId, editState, bumpSuccess, vipSuccess, allCategories,
  pricing, currentBalance, isPremium,
  onEdit, onCancelEdit, onSaveEdit, onEditChange, onFreeBump, onPurchasePromotion, onDelete,
}: CardProps) {
  const isEditing = editingId === ad.id;
  const isBusy = !!busy?.startsWith(ad.id);

  const rawVip = pricing?.vip_daily_price ?? null;
  const rawBump = pricing?.announcement_bump_price ?? null;
  const vipPrice  = rawVip  !== null ? (isPremium ? parseFloat((rawVip  * 0.5).toFixed(2)) : rawVip)  : null;
  const bumpPrice = rawBump !== null ? (isPremium ? parseFloat((rawBump * 0.5).toFixed(2)) : rawBump) : null;
  const canAffordVip  = vipPrice  !== null && currentBalance >= vipPrice;
  const canAffordBump = bumpPrice !== null && currentBalance >= bumpPrice;

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-shadow hover:shadow-sm ${
      ad.is_vip ? 'border-amber-300 shadow-sm shadow-amber-100'
      : ad.is_urgent ? 'border-red-300 shadow-sm shadow-red-100'
      : ad.status === 'rejected' ? 'border-red-200' : 'border-gray-200'
    }`}>
      {/* Rejected notice bar */}
      {ad.status === 'rejected' && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3 space-y-1">
          <div className="flex items-center gap-2">
            <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <p className="text-xs text-red-700 font-semibold">Admin tərəfindən rədd edilib</p>
          </div>
          {ad.rejection_note ? (
            <p className="text-xs text-red-600 pl-5 leading-relaxed">
              <span className="font-medium">Səbəb: </span>{ad.rejection_note}
            </p>
          ) : (
            <p className="text-xs text-red-500 pl-5">Düzəliş edib yenidən göndərə bilərsiniz.</p>
          )}
        </div>
      )}

      {/* Card body */}
      <div className="flex gap-3 p-4">
        {/* Photo */}
        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 relative">
          {ad.photos?.[0] ? (
            <img src={ad.photos[0]} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageOff className="w-5 h-5 text-gray-300" />
            </div>
          )}
          <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
            {ad.is_vip && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide shadow">
                <Star className="w-2.5 h-2.5 fill-amber-900" /> VIP
              </span>
            )}
            {ad.is_urgent && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide shadow">
                <Zap className="w-2.5 h-2.5 fill-white" /> Təcili
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm leading-snug truncate">{ad.title}</p>
              <div className="flex items-center flex-wrap gap-1.5 mt-1">
                {(() => {
                  const type = (ad.type as AdType) || 'sale';
                  const meta = TYPE_BADGE[type];
                  return (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${meta.cls}`}>
                      <meta.Icon className="w-2.5 h-2.5" />
                      {meta.label}
                    </span>
                  );
                })()}
                <span className="text-xs text-gray-400 truncate">{ad.category} · {ad.location}</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {new Date(ad.created_at).toLocaleDateString('az-AZ', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              {ad.price > 0 && (
                <span className="text-sm font-bold text-emerald-700 whitespace-nowrap">
                  {ad.price.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
                </span>
              )}
              <StatusBadge status={ad.status} />
            </div>
          </div>
        </div>
      </div>

      {/* Promotion buttons row */}
      {pricing && (
        <div className="px-4 pb-3 flex items-center gap-2 flex-wrap border-t border-gray-100 pt-3 bg-gradient-to-r from-amber-50/40 to-transparent">
          {/* Premium discount badge */}
          {isPremium && (
            <span className="flex items-center gap-1 text-[10px] font-extrabold text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full uppercase tracking-wide mr-1">
              <Crown className="w-2.5 h-2.5" /> 50% endirim
            </span>
          )}

          {/* VIP button */}
          {!ad.is_vip ? (
            <button
              onClick={() => onPurchasePromotion(ad.id, 'vip')}
              disabled={isBusy}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border-2 transition-all disabled:opacity-50 ${
                canAffordVip
                  ? 'border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              }`}
              title={canAffordVip ? '' : 'Balans kifayət deyil'}
            >
              {busy === ad.id + '-vip'
                ? <Loader2 className="w-3 h-3 animate-spin" />
                : <Star className={`w-3 h-3 ${canAffordVip ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}`} />
              }
              VIP Et
              {vipPrice !== null && (
                <span className={`ml-0.5 font-bold ${canAffordVip ? 'text-amber-700' : 'text-gray-400'}`}>
                  · {vipPrice.toFixed(2)} ₼
                  {isPremium && rawVip !== null && (
                    <span className="line-through ml-1 opacity-50 font-normal">{rawVip.toFixed(2)} ₼</span>
                  )}
                </span>
              )}
            </button>
          ) : (
            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border-2 ${
              vipSuccess === ad.id
                ? 'border-amber-400 bg-amber-100 text-amber-800 animate-pulse'
                : 'border-amber-300 bg-gradient-to-r from-amber-400/20 to-yellow-300/20 text-amber-800'
            }`}>
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> VIP Aktiv
            </span>
          )}

          {/* Paid bump button */}
          <button
            onClick={() => onPurchasePromotion(ad.id, 'bump')}
            disabled={isBusy}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border-2 transition-all disabled:opacity-50 ${
              bumpSuccess === ad.id
                ? 'border-emerald-400 bg-emerald-100 text-emerald-700'
                : canAffordBump
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
            title={canAffordBump ? '' : 'Balans kifayət deyil'}
          >
            {busy === ad.id + '-bump'
              ? <Loader2 className="w-3 h-3 animate-spin" />
              : <TrendingUp className={`w-3 h-3 ${canAffordBump || bumpSuccess === ad.id ? 'text-emerald-600' : 'text-gray-300'}`} />
            }
            {bumpSuccess === ad.id ? 'Qabağa çəkildi!' : 'Qabağa Çək'}
            {bumpPrice !== null && bumpSuccess !== ad.id && (
              <span className={`ml-0.5 font-bold ${canAffordBump ? 'text-emerald-700' : 'text-gray-400'}`}>
                · {bumpPrice.toFixed(2)} ₼
                {isPremium && rawBump !== null && (
                  <span className="line-through ml-1 opacity-50 font-normal">{rawBump.toFixed(2)} ₼</span>
                )}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Edit form */}
      {isEditing && editState && (
        <div className="border-t border-gray-100 px-4 py-4 bg-gray-50 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Başlıq</label>
              <input
                value={editState.title}
                onChange={(e) => onEditChange('title', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Qiymət (₼)</label>
              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={editState.price}
                onChange={(e) => onEditChange('price', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kateqoriya</label>
              <select
                value={editState.category}
                onChange={(e) => onEditChange('category', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Rayon</label>
              <select
                value={editState.location}
                onChange={(e) => onEditChange('location', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Açıqlama</label>
            <textarea
              value={editState.description}
              onChange={(e) => onEditChange('description', e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onSaveEdit(ad.id)}
              disabled={busy === ad.id + '-edit'}
              className="flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
            >
              {busy === ad.id + '-edit' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              Yadda saxla
            </button>
            <button
              onClick={onCancelEdit}
              className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg border border-gray-200 transition-colors"
            >
              <X className="w-3 h-3" /> Ləğv et
            </button>
          </div>
        </div>
      )}

      {/* Action bar */}
      <div className="border-t border-gray-100 px-4 py-2.5 flex items-center gap-2 flex-wrap bg-gray-50/50">
        <button
          onClick={() => onFreeBump(ad.id)}
          disabled={isBusy}
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
            bumpSuccess === ad.id
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-white hover:bg-gray-100 text-gray-500 border border-gray-200'
          }`}
          title="Pulsuzdur — sadəcə sıranızı yeniləyir"
        >
          {busy === ad.id + '-bump' ? <Loader2 className="w-3 h-3 animate-spin" /> : <TrendingUp className="w-3 h-3" />}
          Pulsuz yenilə
        </button>

        {!isEditing && (
          <button
            onClick={() => onEdit(ad)}
            disabled={isBusy}
            className="flex items-center gap-1.5 text-xs font-medium bg-white hover:bg-blue-50 text-gray-600 hover:text-blue-700 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            <Pencil className="w-3 h-3" /> Redaktə et
          </button>
        )}

        <button
          onClick={() => onDelete(ad.id)}
          disabled={isBusy}
          className="flex items-center gap-1.5 text-xs font-medium bg-white hover:bg-red-50 text-gray-500 hover:text-red-600 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ml-auto"
        >
          {busy === ad.id + '-delete' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
          Sil
        </button>
      </div>
    </div>
  );
}

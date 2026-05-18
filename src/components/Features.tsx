import { useState, useEffect, useCallback } from 'react';
import { getApprovedAds, type Ad, type AdType, CATEGORIES } from '../lib/ads';
import {
  MapPin, Phone, Star, ImageOff, Loader2, Search,
  SlidersHorizontal, X, ChevronLeft, ChevronRight, MessageCircle, Zap,
  ShoppingBag, ShoppingCart, Tractor, BadgeCheck,
} from 'lucide-react';

const LOCATIONS = [
  'Bakı', 'Sumqayıt', 'Gəncə', 'Lənkəran', 'Şirvan', 'Naxçıvan',
  'Mingəçevir', 'Naftalan', 'Şuşa', 'Xankəndi', 'Abşeron', 'Ağcabədi',
  'Ağdam', 'Ağdaş', 'Ağstafa', 'Ağsu', 'Astara', 'Balakən', 'Bərdə',
  'Beyləqan', 'Biləsuvar', 'Cəbrayıl', 'Cəlilabad', 'Daşkəsən', 'Füzuli',
  'Gədəbəy', 'Goranboy', 'Göyçay', 'Göygöl', 'Hacıqabul', 'İmişli',
  'İsmayıllı', 'Kəlbəcər', 'Kürdəmir', 'Laçın', 'Lerik', 'Masallı',
  'Neftçala', 'Oğuz', 'Qax', 'Qazax', 'Qəbələ', 'Qobustan', 'Quba',
  'Qubadlı', 'Qusar', 'Saatlı', 'Sabirabad', 'Salyan', 'Şamaxı', 'Şəki',
  'Şəmkir', 'Samux', 'Siyəzən', 'Tərtər', 'Tovuz', 'Ucar', 'Xaçmaz',
  'Xızı', 'Xocavənd', 'Yardımlı', 'Zaqatala', 'Zəngilan', 'Zərdab',
];

const ALL = '';

type AdWithProfile = Ad & { profiles?: { business_name: string | null } | null };

const TYPE_META: Record<AdType, { label: string; Icon: React.ElementType; badge: string; cardAccent: string; priceColor: string }> = {
  sale: {
    label: 'Satılır',
    Icon: ShoppingBag,
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cardAccent: 'bg-gradient-to-r from-emerald-500 to-green-400',
    priceColor: 'text-emerald-700',
  },
  request: {
    label: 'Alınır',
    Icon: ShoppingCart,
    badge: 'bg-blue-100 text-blue-700 border-blue-200',
    cardAccent: 'bg-gradient-to-r from-blue-500 to-blue-400',
    priceColor: 'text-blue-700',
  },
  rental: {
    label: 'İcarə',
    Icon: Tractor,
    badge: 'bg-orange-100 text-orange-700 border-orange-200',
    cardAccent: 'bg-gradient-to-r from-orange-500 to-amber-400',
    priceColor: 'text-orange-700',
  },
};

function formatPrice(price: number): string {
  if (!price) return 'Razılaşma ilə';
  return `${price.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼`;
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'indi';
  if (diff < 3600) return `${Math.floor(diff / 60)} dəq əvvəl`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} saat əvvəl`;
  return `${Math.floor(diff / 86400)} gün əvvəl`;
}

interface Props {
  onAddListing: () => void;
  activeType: AdType | null;
}

export default function Features({ onAddListing, activeType }: Props) {
  const [ads, setAds] = useState<AdWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL);
  const [location, setLocation] = useState(ALL);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    getApprovedAds()
      .then((data) => setAds(data as AdWithProfile[]))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const clearFilters = useCallback(() => {
    setCategory(ALL);
    setLocation(ALL);
    setMinPrice('');
    setMaxPrice('');
    setSearch('');
  }, []);

  const hasActiveFilters = category || location || minPrice || maxPrice;

  const filtered = ads.filter((ad) => {
    if (activeType && ad.type !== activeType) return false;
    const q = search.toLowerCase();
    if (q && !ad.title.toLowerCase().includes(q) && !ad.location.toLowerCase().includes(q) && !ad.category.toLowerCase().includes(q)) return false;
    if (category && ad.category !== category) return false;
    if (location && ad.location !== location) return false;
    if (minPrice && ad.price < parseFloat(minPrice)) return false;
    if (maxPrice && ad.price > parseFloat(maxPrice)) return false;
    return true;
  });

  const vipAds = filtered.filter((a) => a.is_vip);
  const regularAds = filtered.filter((a) => !a.is_vip);
  const urgentCount = filtered.filter((a) => a.is_urgent && !a.is_vip).length;

  const sectionTitle = activeType ? TYPE_META[activeType].label + ' Elanlar' : 'Son Elanlar';
  const countLabel = loading ? 'Yüklənir...' : `${filtered.length} elan`;

  return (
    <section id="listings" className="py-12 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Heading row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{sectionTitle}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{countLabel}</p>
          </div>
          <button
            onClick={onAddListing}
            className="text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-xl transition-colors"
          >
            + Elan yerləşdir
          </button>
        </div>

        {/* Search + filter toggle */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Elan adı, kateqoriya və ya yer axtar..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
              hasActiveFilters
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filterlər
            {hasActiveFilters && (
              <span className="w-4 h-4 bg-white text-emerald-700 rounded-full text-xs font-bold flex items-center justify-center leading-none">
                {[category, location, minPrice, maxPrice].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Filter panel */}
        {sidebarOpen && (
          <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Kateqoriya</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Hamısı</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Rayon</label>
              <select value={location} onChange={(e) => setLocation(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Bütün rayonlar</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Min qiymət (₼)</label>
              <input type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Maks qiymət (₼)</label>
              <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Limitsiz"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            {hasActiveFilters && (
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 font-medium">
                  <X className="w-3.5 h-3.5" /> Filterləri sıfırla
                </button>
              </div>
            )}
          </div>
        )}

        {loading && (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          </div>
        )}
        {!loading && error && (
          <div className="py-10 text-center text-red-600 text-sm">{error}</div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-500 text-sm mb-4">Elan tapılmadı.</p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-emerald-600 hover:text-emerald-800 font-medium underline">
                Filterləri sıfırla
              </button>
            )}
          </div>
        )}

        {vipAds.length > 0 && (
          <VipSlider ads={vipAds} expanded={expanded} setExpanded={setExpanded} />
        )}

        {regularAds.length > 0 && (
          <>
            {urgentCount > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4 fill-red-500 text-red-500" />
                <span className="text-sm font-bold text-red-700">Təcili Elanlar</span>
                <span className="text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">{urgentCount}</span>
              </div>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {regularAds.map((ad) => (
                <AdCard key={ad.id} ad={ad} expanded={expanded} setExpanded={setExpanded} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ── VIP slider ── */
function VipSlider({ ads, expanded, setExpanded }: { ads: AdWithProfile[]; expanded: string | null; setExpanded: (id: string | null) => void }) {
  const [offset, setOffset] = useState(0);
  const visible = 3;
  const canPrev = offset > 0;
  const canNext = offset + visible < ads.length;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
          <span className="text-sm font-bold text-amber-800">VIP Elanlar</span>
          <span className="text-xs font-semibold text-amber-700 bg-gradient-to-r from-amber-100 to-yellow-100 border border-amber-300 px-2 py-0.5 rounded-full">{ads.length}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={!canPrev}
            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-amber-400 hover:text-amber-600 disabled:opacity-30 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => setOffset((o) => Math.min(ads.length - visible, o + 1))} disabled={!canNext}
            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-amber-400 hover:text-amber-600 disabled:opacity-30 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ads.slice(offset, offset + visible).map((ad) => (
          <AdCard key={ad.id} ad={ad} expanded={expanded} setExpanded={setExpanded} />
        ))}
      </div>
    </div>
  );
}

/* ── Ad card ── */
function buildWhatsAppUrl(phone: string, title: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? '994' + digits.slice(1) : digits.startsWith('994') ? digits : '994' + digits;
  const message = encodeURIComponent(`Salam, "${title}" elanı ilə bağlı yazıram.`);
  return `https://wa.me/${normalized}?text=${message}`;
}

interface CardProps {
  ad: AdWithProfile;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
}

function AdCard({ ad, expanded, setExpanded }: CardProps) {
  const isOpen = expanded === ad.id;
  const hasPhoto = ad.photos && ad.photos.length > 0;
  const isProfessional = !!(ad.profiles?.business_name);

  const adType: AdType = (ad.type as AdType) || 'sale';
  const typeMeta = TYPE_META[adType];

  const borderClass = ad.is_vip
    ? 'border-amber-300 shadow-sm shadow-amber-100 ring-1 ring-amber-200'
    : ad.is_urgent
      ? 'border-red-300 shadow-sm shadow-red-100 ring-1 ring-red-200'
      : 'border-gray-200 hover:border-gray-300';

  return (
    <div className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 hover:shadow-md ${borderClass}`}>
      {/* Photo */}
      <div className="relative w-full h-44 bg-gray-100 overflow-hidden">
        {hasPhoto ? (
          <img src={ad.photos[0]} alt={ad.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-300">
            <ImageOff className="w-8 h-8" />
            <span className="text-xs">Şəkil yox</span>
          </div>
        )}

        {/* Status badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {ad.is_vip && (
            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-[11px] font-extrabold px-2.5 py-1 rounded-lg shadow-md tracking-wide uppercase">
              <Star className="w-3 h-3 fill-amber-900 text-amber-900" /> VIP
            </span>
          )}
          {ad.is_urgent && (
            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-rose-500 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-lg shadow-md tracking-wide uppercase animate-pulse">
              <Zap className="w-3 h-3 fill-white text-white" /> Təcili
            </span>
          )}
        </div>

        {/* Peşəkar badge */}
        {isProfessional && (
          <div className="absolute top-2 right-2">
            <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm">
              <BadgeCheck className="w-3 h-3 text-emerald-600" />
              Peşəkar
            </span>
          </div>
        )}

        {ad.photos.length > 1 && (
          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded-md">
            +{ad.photos.length - 1}
          </span>
        )}
      </div>

      {/* Colour accent strip */}
      <div className={`h-0.5 w-full ${
        ad.is_vip ? 'bg-gradient-to-r from-amber-400 to-yellow-300'
        : ad.is_urgent ? 'bg-gradient-to-r from-red-600 to-rose-400'
        : typeMeta.cardAccent
      }`} />

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{ad.title}</h3>
          <span className={`shrink-0 text-sm font-bold whitespace-nowrap ${typeMeta.priceColor}`}>{formatPrice(ad.price)}</span>
        </div>

        <div className="flex items-center flex-wrap gap-x-1.5 gap-y-1 text-xs text-gray-500 mb-3">
          {/* Type badge */}
          <span className={`inline-flex items-center gap-1 border font-semibold px-2 py-0.5 rounded-full ${typeMeta.badge}`}>
            <typeMeta.Icon className="w-3 h-3" />
            {typeMeta.label}
          </span>
          <span>·</span>
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{ad.category}</span>
          <span>·</span>
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{ad.location}</span>
          <span>·</span>
          <span className="shrink-0 text-gray-400">{timeAgo(ad.created_at)}</span>
        </div>

        {ad.description && (
          <p className={`text-xs text-gray-600 leading-relaxed mb-2 ${isOpen ? '' : 'line-clamp-2'}`}>
            {ad.description}
          </p>
        )}
        {ad.description && ad.description.length > 100 && (
          <button onClick={() => setExpanded(isOpen ? null : ad.id)}
            className="text-xs text-emerald-600 hover:text-emerald-800 font-medium mb-3">
            {isOpen ? 'Daha az' : 'Daha çox'}
          </button>
        )}

        <div className="flex gap-2">
          <a href={`tel:${ad.phone}`}
            className="flex items-center justify-center gap-1.5 flex-1 py-2 rounded-xl border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-sm font-medium transition-colors">
            <Phone className="w-3.5 h-3.5" />
            {ad.phone}
          </a>
          <a href={buildWhatsAppUrl(ad.phone, ad.title)} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-semibold transition-colors shadow-sm">
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Upload, X, Loader2, CheckCircle, ImageOff, ShoppingBag, ShoppingCart, Tractor } from 'lucide-react';
import { createAd, uploadPhoto, upsertProfile, getProfile, getCategories, CATEGORIES, type AdType } from '../lib/ads';
import { supabase } from '../lib/supabase';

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

const AZ_OPERATORS = ['10', '50', '51', '55', '70', '77', '99'];

// Treat a file as an image if MIME starts with image/ OR extension is a known image type
function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif', 'bmp', 'tiff', 'tif'].includes(ext);
}

interface PhotoSlot {
  file: File;
  preview: string;        // local object URL for instant preview
  url: string | null;     // remote URL once uploaded
  uploading: boolean;
  error: string;
}

const AD_TYPE_OPTIONS: { type: AdType; label: string; sub: string; Icon: React.ElementType; cls: string; activeCls: string }[] = [
  { type: 'sale',    label: 'Satılır',  sub: 'Məhsul və ya heyvan satıram',     Icon: ShoppingBag,  cls: 'border-gray-200 hover:border-emerald-400 hover:bg-emerald-50', activeCls: 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300' },
  { type: 'request', label: 'Alınır',   sub: 'Məhsul almaq istəyirəm',          Icon: ShoppingCart, cls: 'border-gray-200 hover:border-blue-400 hover:bg-blue-50',     activeCls: 'border-blue-500 bg-blue-50 ring-2 ring-blue-300' },
  { type: 'rental',  label: 'İcarə',    sub: 'Texnika icarəyə verirəm / alıram', Icon: Tractor,      cls: 'border-gray-200 hover:border-orange-400 hover:bg-orange-50',  activeCls: 'border-orange-500 bg-orange-50 ring-2 ring-orange-300' },
];

interface Props {
  onBack: () => void;
  onSuccess?: (type: AdType) => void;
  initialAdType?: AdType;
}

// Placeholder ad id used during pre-upload; replaced after insert
const TEMP_PREFIX = 'tmp';

export default function AddListingForm({ onBack, onSuccess, initialAdType }: Props) {
  const [step, setStep] = useState<'listing' | 'done'>('listing');
  const [adType, setAdType] = useState<AdType>(initialAdType ?? 'sale');
  const [form, setForm] = useState({
    title: '',
    category: '',
    customCategory: '',
    price: '',
    location: '',
    phoneOperator: '50',
    phoneDigits: '',
    description: '',
    sellerName: '',
  });
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [slots, setSlots] = useState<PhotoSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Load any admin-added extra categories from the DB
  useEffect(() => {
    getCategories().then(setExtraCategories).catch(() => {});
  }, []);

  // Pre-fill phone from profile, falling back to the synthetic email (994XXXXXXXXX@agro.az)
  useEffect(() => {
    async function loadPhone() {
      try {
        const profile = await getProfile();
        let rawPhone = profile?.phone ?? '';

        // Fallback: derive phone from synthetic email if profile has no phone
        if (!rawPhone) {
          const { data: { user } } = await supabase.auth.getUser();
          const email = user?.email ?? '';
          if (email.endsWith('@agro.az')) {
            rawPhone = '+' + email.replace('@agro.az', '');
          }
        }

        if (!rawPhone) return;

        const digits = rawPhone.replace(/\D/g, '');
        const local = digits.startsWith('994') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
        if (local.length >= 9) {
          const op = local.slice(0, 2);
          const rest = local.slice(2, 9);
          if (AZ_OPERATORS.includes(op)) {
            setForm((f) => ({ ...f, phoneOperator: op, phoneDigits: rest }));
          }
        }
      } catch {
        // ignore — phone field stays editable
      }
    }
    loadPhone();
  }, []);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const incoming = Array.from(files)
      .filter(isImageFile)
      .slice(0, 5 - slots.length);

    if (!incoming.length) return;

    // Add slots immediately so previews appear right away
    const newSlots: PhotoSlot[] = incoming.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      url: null,
      uploading: true,
      error: '',
    }));
    setSlots((s) => [...s, ...newSlots]);

    // Upload each file to a temp path; will be moved to real adId on submit
    for (let i = 0; i < incoming.length; i++) {
      const file = incoming[i];
      const tempAdId = `${TEMP_PREFIX}-${Date.now()}-${i}`;
      try {
        const url = await uploadPhoto(file, tempAdId);
        setSlots((s) =>
          s.map((slot) =>
            slot.file === file ? { ...slot, url, uploading: false } : slot
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setSlots((s) =>
          s.map((slot) =>
            slot.file === file ? { ...slot, uploading: false, error: msg } : slot
          )
        );
      }
    }
  }

  function removePhoto(i: number) {
    setSlots((s) => {
      URL.revokeObjectURL(s[i].preview);
      return s.filter((_, idx) => idx !== i);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) { setError('Başlıq daxil edilməlidir.'); return; }
    if (!form.category) { setError('Kateqoriya seçilməlidir.'); return; }
    if (form.category === 'Digər' && !form.customCategory.trim()) {
      setError('Zəhmət olmasa malın növünü qeyd edin.'); return;
    }
    if (!form.location) { setError('Rayon / Şəhər seçilməlidir.'); return; }
    if (form.phoneDigits.replace(/\D/g, '').length !== 7) {
      setError('Telefon nömrəsinin son 7 rəqəmi daxil edilməlidir.');
      return;
    }
    if (slots.some((s) => s.uploading)) {
      setError('Şəkillər hələ yüklənir, bir az gözləyin.');
      return;
    }

    const phone = `+994${form.phoneOperator}${form.phoneDigits.replace(/\D/g, '')}`;
    const uploadedUrls = slots.filter((s) => s.url).map((s) => s.url as string);

    setLoading(true);
    try {
      // Always persist phone (and name if provided) to profile
      await upsertProfile(form.sellerName.trim(), phone);
      // Pass already-uploaded URLs as strings; createAd will save them via RPC
      await createAd(
        {
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          custom_category: form.category === 'Digər' ? form.customCategory.trim() : null,
          price: parseFloat(form.price) || 0,
          location: form.location,
          phone,
          type: adType,
          supply_type: null,
          budget_range: null,
          has_operator: null,
          rental_period: null,
          equipment_type: null,
        },
        [], // no files to upload — already done above
        uploadedUrls,
      );
      setStep('done');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[AddListingForm] submit error:', err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (step === 'done') {
    const typeMeta = AD_TYPE_OPTIONS.find((o) => o.type === adType)!;
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center max-w-md w-full">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Elan göndərildi!</h2>
          <p className="text-gray-500 text-sm mb-1">Elan növü:</p>
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full border mb-6 ${typeMeta.activeCls}`}>
            <typeMeta.Icon className="w-4 h-4" /> {typeMeta.label}
          </span>
          <p className="text-gray-600 mb-8">Elanınız moderasiya üçün göndərildi. Yoxlandıqdan sonra dərc olunacaq.</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => onSuccess ? onSuccess(adType) : onBack()}
              className="px-6 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Elanları gör
            </button>
            <button
              onClick={() => {
                setStep('listing');
                setForm({ title: '', category: '', customCategory: '', price: '', location: '', phoneOperator: '50', phoneDigits: '', description: '', sellerName: '' });
                slots.forEach((s) => URL.revokeObjectURL(s.preview));
                setSlots([]);
              }}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
            >
              Yeni elan
            </button>
          </div>
        </div>
      </div>
    );
  }

  const anyUploading = slots.some((s) => s.uploading);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-gray-900">Elan yerləşdir</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 break-words">
            {error}
          </div>
        )}

        {/* Ad type selector */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Elan növü <span className="text-red-500">*</span></h2>
          <div className="grid grid-cols-3 gap-3">
            {AD_TYPE_OPTIONS.map(({ type, label, sub, Icon, cls, activeCls }) => (
              <button
                key={type}
                type="button"
                onClick={() => setAdType(type)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${adType === type ? activeCls : cls}`}
              >
                <Icon className={`w-6 h-6 ${adType === type ? (type === 'sale' ? 'text-emerald-600' : type === 'request' ? 'text-blue-600' : 'text-orange-500') : 'text-gray-400'}`} />
                <span className={`text-sm font-bold leading-tight ${adType === type ? 'text-gray-900' : 'text-gray-600'}`}>{label}</span>
                <span className="text-[10px] text-gray-400 leading-tight hidden sm:block">{sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Photos */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-1">Şəkillər</h2>
          <p className="text-sm text-gray-500 mb-4">Maksimum 5 şəkil yükləyə bilərsiniz</p>
          <div className="flex flex-wrap gap-3">
            {slots.map((slot, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                <img src={slot.preview} alt="" className="w-full h-full object-cover" />

                {/* Uploading overlay */}
                {slot.uploading && (
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-1">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                    <span className="text-white text-xs font-medium">Yüklənir</span>
                  </div>
                )}

                {/* Error overlay */}
                {!slot.uploading && slot.error && (
                  <div className="absolute inset-0 bg-red-500/80 flex flex-col items-center justify-center gap-1 p-1">
                    <ImageOff className="w-5 h-5 text-white" />
                    <span className="text-white text-xs text-center leading-tight">Xəta</span>
                  </div>
                )}

                {/* Success tick */}
                {!slot.uploading && !slot.error && slot.url && (
                  <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3.5 h-3.5 text-white" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {slots.length < 5 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 hover:border-emerald-400 flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-emerald-600 transition-colors"
              >
                <Upload className="w-5 h-5" />
                <span className="text-xs">Əlavə et</span>
              </button>
            )}
          </div>

          {anyUploading && (
            <p className="mt-3 text-xs text-amber-600 flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" />
              Şəkillər yüklənir, gözləyin...
            </p>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*,image/heic,image/heif,.heic,.heif"
            multiple
            className="hidden"
            onChange={(e) => addPhotos(e.target.files)}
          />
        </div>

        {/* Main info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Elan məlumatları</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Başlıq <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="məs. 50 ton buğda satılır"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kateqoriya <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => set('category', e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="">Seçin...</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  {extraCategories.filter((c) => !CATEGORIES.includes(c)).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              {form.category === 'Digər' && (
                <div>
                  <input
                    type="text"
                    value={form.customCategory}
                    onChange={(e) => set('customCategory', e.target.value)}
                    placeholder="Zəhmət olmasa malın növünü qeyd edin"
                    maxLength={80}
                    className="w-full px-4 py-2.5 border border-amber-300 bg-amber-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent placeholder-amber-400"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qiymət (AZN)</label>
              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rayon / Şəhər <span className="text-red-500">*</span>
              </label>
              <select
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="">Seçin...</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <select
                  value={form.phoneOperator}
                  disabled
                  className="w-28 shrink-0 px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                >
                  {AZ_OPERATORS.map((op) => (
                    <option key={op} value={op}>(+994) {op}</option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={7}
                  value={form.phoneDigits}
                  readOnly
                  placeholder="0000000"
                  className="flex-1 min-w-0 px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-gray-400">Qeydiyyat nömrəsi — dəyişdirilə bilməz</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ətraflı məlumat</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={4}
              placeholder="Məhsul haqqında əlavə məlumat..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Seller/buyer/lessor info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">
            {adType === 'request' ? 'Alıcı məlumatları (ixtiyari)' : adType === 'rental' ? 'İcarə verənin məlumatları (ixtiyari)' : 'Satıcı məlumatları (ixtiyari)'}
          </h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ad və soyad</label>
            <input
              type="text"
              value={form.sellerName}
              onChange={(e) => set('sellerName', e.target.value)}
              placeholder="Ad Soyad"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || anyUploading}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold py-3.5 rounded-xl transition-colors text-sm"
        >
          {(loading || anyUploading) && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? 'Göndərilir...' : anyUploading ? 'Şəkillər yüklənir...' : 'Elanı göndər'}
        </button>
      </form>
    </div>
  );
}

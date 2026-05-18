import { useState, useEffect } from 'react';
import {
  getAllAds, approveAd, rejectAd, toggleVip, toggleUrgent, deleteAd, adminBumpAd,
  getCategories, adminAddCategory, adminDeleteCategory,
  getPricingConfig, savePricingConfig, getAdminTransactions,
  type AdWithProfile, type PricingConfig, type Transaction,
} from '../lib/ads';
import { signOut } from '../lib/auth';
import {
  CheckCircle, XCircle, Trash2, Star, LogOut,
  Loader2, Search, Filter, RefreshCw, ShieldCheck, ImageOff, Home, TrendingUp,
  Tag, Plus, AlertTriangle, MessageSquare, Zap, Wallet, BarChart2,
} from 'lucide-react';
import FinanceTab from './FinanceTab';

type FilterStatus = 'all' | 'pending' | 'approved' | 'rejected';
type Tab = 'ads' | 'categories' | 'finance' | 'analytics';

interface Props {
  onGoHome: () => void;
}

export default function AdminDashboard({ onGoHome }: Props) {
  const [tab, setTab] = useState<Tab>('ads');
  const [ads, setAds] = useState<AdWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('pending');
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Reject note modal state
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  // Categories tab state
  const [categories, setCategories] = useState<string[]>([]);
  const [catLoading, setCatLoading] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [catError, setCatError] = useState('');
  const [catBusy, setCatBusy] = useState<string | null>(null);

  // Finance tab state
  const [pricing, setPricing] = useState<PricingConfig>({
    vip_daily_price: 5,
    announcement_bump_price: 2,
    premium_subscription_monthly: 25,
  });
  const [pricingDraft, setPricingDraft] = useState<PricingConfig>({
    vip_daily_price: 5,
    announcement_bump_price: 2,
    premium_subscription_monthly: 25,
  });
  const [financeLoading, setFinanceLoading] = useState(false);
  const [financeError, setFinanceError] = useState('');
  const [financeSaving, setFinanceSaving] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await getAllAds();
      setAds(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function loadCategories() {
    setCatLoading(true);
    try { setCategories(await getCategories()); }
    finally { setCatLoading(false); }
  }

  useEffect(() => { loadCategories(); }, []);

  async function loadFinance() {
    setFinanceLoading(true);
    setFinanceError('');
    try {
      const cfg = await getPricingConfig();
      setPricing(cfg);
      setPricingDraft(cfg);
    } catch (err) {
      setFinanceError(err instanceof Error ? err.message : String(err));
    } finally {
      setFinanceLoading(false);
    }
  }

  async function loadTransactions() {
    setTxLoading(true);
    try {
      setTransactions(await getAdminTransactions());
    } catch {
      // non-fatal
    } finally {
      setTxLoading(false);
    }
  }

  useEffect(() => {
    if (tab === 'finance' || tab === 'analytics') {
      loadFinance();
      loadTransactions();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  async function handleSavePrice(key: keyof PricingConfig) {
    setFinanceError('');
    setFinanceSaving(key);
    try {
      await savePricingConfig(key, pricingDraft[key]);
      setPricing((p) => ({ ...p, [key]: pricingDraft[key] }));
    } catch (err) {
      setFinanceError(err instanceof Error ? err.message : String(err));
    } finally {
      setFinanceSaving(null);
    }
  }

  async function handleAddCategory() {
    const name = newCatName.trim();
    if (!name) return;
    setCatError('');
    setCatBusy('add');
    try {
      await adminAddCategory(name);
      setNewCatName('');
      await loadCategories();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : String(err));
    } finally {
      setCatBusy(null);
    }
  }

  async function handleDeleteCategory(name: string) {
    if (!confirm(`"${name}" kateqoriyasını silmək istədiyinizdən əminsiniz?`)) return;
    setCatError('');
    setCatBusy(name);
    try {
      await adminDeleteCategory(name);
      await loadCategories();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : String(err));
    } finally {
      setCatBusy(null);
    }
  }

  async function handlePromoteCustomCategory(name: string) {
    setCatError('');
    setCatBusy('promote-' + name);
    try {
      await adminAddCategory(name);
      await loadCategories();
    } catch (err) {
      setCatError(err instanceof Error ? err.message : String(err));
    } finally {
      setCatBusy(null);
    }
  }

  async function handleApprove(id: string, approved: boolean) {
    setActionError('');
    setBusy(id + '-approve');
    try {
      await approveAd(id, approved);
      const newStatus = approved ? 'approved' : 'pending';
      setAds((a) => a.map((ad) => ad.id === id ? { ...ad, is_approved: approved, status: newStatus } : ad));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[handleApprove]', err);
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  }

  function handleReject(id: string) {
    setRejectTarget(id);
    setRejectNote('');
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    const id = rejectTarget;
    setRejectTarget(null);
    setActionError('');
    setBusy(id + '-reject');
    try {
      await rejectAd(id, rejectNote.trim() || undefined);
      setAds((a) => a.map((ad) => ad.id === id
        ? { ...ad, is_approved: false, status: 'rejected', rejection_note: rejectNote.trim() || null }
        : ad
      ));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[handleReject]', err);
      setActionError(msg);
    } finally {
      setBusy(null);
      setRejectNote('');
    }
  }

  async function handleVip(id: string, vip: boolean) {
    setActionError('');
    setBusy(id + '-vip');
    try {
      await toggleVip(id, vip);
      setAds((a) => a.map((ad) => ad.id === id ? { ...ad, is_vip: vip } : ad));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[handleVip]', err);
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  }

  async function handleUrgent(id: string, urgent: boolean) {
    setActionError('');
    setBusy(id + '-urgent');
    try {
      await toggleUrgent(id, urgent);
      setAds((a) => a.map((ad) => ad.id === id ? { ...ad, is_urgent: urgent } : ad));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[handleUrgent]', err);
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  }

  async function handleBump(id: string) {
    setActionError('');
    setBusy(id + '-bump');
    try {
      await adminBumpAd(id);
      const now = new Date().toISOString();
      setAds((a) => a.map((ad) => ad.id === id ? { ...ad, created_at: now } : a));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Bu elanı silmək istədiyinizdən əminsiniz?')) return;
    setActionError('');
    setBusy(id + '-delete');
    try {
      await deleteAd(id);
      setAds((a) => a.filter((ad) => ad.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[handleDelete]', err);
      setActionError(msg);
    } finally {
      setBusy(null);
    }
  }

  const filtered = ads.filter((ad) => {
    const matchSearch = ad.title.toLowerCase().includes(search.toLowerCase()) ||
      ad.location.toLowerCase().includes(search.toLowerCase()) ||
      (ad.profiles?.name ?? '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' ? true : ad.status === filter;
    return matchSearch && matchFilter;
  });

  const counts = {
    all: ads.length,
    pending: ads.filter((a) => a.status === 'pending').length,
    approved: ads.filter((a) => a.status === 'approved').length,
    rejected: ads.filter((a) => a.status === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Reject note modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-900 text-base mb-1">Elanı rədd et</h3>
            <p className="text-sm text-gray-500 mb-4">İstəyə bağlı: sahibinə göstəriləcək qısa izahat yazın.</p>
            <textarea
              autoFocus
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="məs. Qiymət göstərilməyib, şəkil azdır..."
              maxLength={300}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{rejectNote.length}/300</p>
            <div className="flex gap-2 mt-4">
              <button
                onClick={confirmReject}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
              >
                Rədd et
              </button>
              <button
                onClick={() => { setRejectTarget(null); setRejectNote(''); }}
                className="flex-1 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                Ləğv et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span className="font-bold text-gray-900">Admin Panel</span>
            <span className="text-xs bg-emerald-100 text-emerald-700 font-medium px-2 py-0.5 rounded-full ml-1">AqroElan</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onGoHome}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors"
            >
              <Home className="w-4 h-4" />
              Sayta keçid
            </button>
            <div className="h-4 w-px bg-gray-200" />
            <button
              onClick={() => signOut()}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Çıxış
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab('ads')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'ads' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Filter className="w-4 h-4" /> Elanlar
          </button>
          <button
            onClick={() => setTab('categories')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'categories' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Tag className="w-4 h-4" /> Kateqoriyalar
          </button>
          <button
            onClick={() => setTab('finance')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'finance' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Wallet className="w-4 h-4" /> Maliyyə
          </button>
          <button
            onClick={() => setTab('analytics')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'analytics' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Maliyyə Analitikası
          </button>
        </div>

        {/* Categories Tab */}
        {tab === 'categories' && (
          <div className="space-y-4">
            {catError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start justify-between gap-3">
                <span>{catError}</span>
                <button onClick={() => setCatError('')} className="shrink-0 text-red-400 hover:text-red-600 font-bold">✕</button>
              </div>
            )}
            {/* Add new category */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">Yeni kateqoriya əlavə et</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                  placeholder="Kateqoriya adı..."
                  maxLength={80}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleAddCategory}
                  disabled={catBusy === 'add' || !newCatName.trim()}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  {catBusy === 'add' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Əlavə et
                </button>
              </div>
            </div>

            {/* Existing categories */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3 text-sm">Mövcud kateqoriyalar ({categories.length})</h3>
              {catLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>
              ) : categories.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-6">Hələ kateqoriya yoxdur.</p>
              ) : (
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div key={cat} className="flex items-center justify-between px-4 py-2.5 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-800">{cat}</span>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        disabled={catBusy === cat}
                        className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50 transition-colors"
                      >
                        {catBusy === cat ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                        Sil
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Finance Tab (pricing config only) ── */}
        {tab === 'finance' && (
          <FinanceTab
            mode="pricing"
            pricing={pricing}
            pricingDraft={pricingDraft}
            financeLoading={financeLoading}
            financeError={financeError}
            financeSaving={financeSaving}
            transactions={transactions}
            txLoading={txLoading}
            onPricingDraftChange={(key, val) => setPricingDraft((d) => ({ ...d, [key]: val }))}
            onSavePrice={handleSavePrice}
            onReloadTransactions={loadTransactions}
            onClearError={() => setFinanceError('')}
          />
        )}

        {/* ── Analytics Tab ── */}
        {tab === 'analytics' && (
          <FinanceTab
            mode="analytics"
            pricing={pricing}
            pricingDraft={pricingDraft}
            financeLoading={financeLoading}
            financeError={financeError}
            financeSaving={financeSaving}
            transactions={transactions}
            txLoading={txLoading}
            onPricingDraftChange={(key, val) => setPricingDraft((d) => ({ ...d, [key]: val }))}
            onSavePrice={handleSavePrice}
            onReloadTransactions={loadTransactions}
            onClearError={() => setFinanceError('')}
          />
        )}

        {tab === 'ads' && <>
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {([
            { key: 'all',      label: 'Bütün elanlar',   activeClass: 'bg-gray-700 border-gray-700 text-white' },
            { key: 'pending',  label: 'Gözləyən',        activeClass: 'bg-amber-500 border-amber-500 text-white' },
            { key: 'approved', label: 'Təsdiqlənmiş',    activeClass: 'bg-emerald-600 border-emerald-600 text-white' },
            { key: 'rejected', label: 'Rədd edilmiş',    activeClass: 'bg-red-600 border-red-600 text-white' },
          ] as { key: FilterStatus; label: string; activeClass: string }[]).map(({ key, label, activeClass }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`p-4 rounded-xl border text-left transition-all ${
                filter === key ? activeClass : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className={`text-2xl font-bold ${filter === key ? 'text-white' : 'text-gray-900'}`}>{counts[key]}</p>
              <p className={`text-xs font-medium mt-0.5 ${filter === key ? 'text-white/80' : 'text-gray-500'}`}>{label}</p>
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Elan, yer və ya satıcıya görə axtarış..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={load}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Action error */}
        {actionError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start justify-between gap-3">
            <span className="break-words">{actionError}</span>
            <button onClick={() => setActionError('')} className="shrink-0 text-red-400 hover:text-red-600 font-bold">✕</button>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-20 text-center text-gray-500">
            <Filter className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">Elan tapılmadı</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ad) => (
              <div
                key={ad.id}
                className={`bg-white rounded-xl border transition-all ${
                  ad.is_vip ? 'border-amber-300 shadow-sm shadow-amber-100'
                  : ad.is_urgent ? 'border-red-300 shadow-sm shadow-red-100'
                  : 'border-gray-200'
                }`}
              >
                <div className="p-4 flex gap-4 items-start">
                  {/* Photo */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                    {ad.photos?.[0] ? (
                      <img
                        src={ad.photos[0]}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const el = e.currentTarget;
                          el.style.display = 'none';
                          el.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`w-full h-full flex flex-col items-center justify-center gap-1 ${ad.photos?.[0] ? 'hidden' : ''}`}>
                      <ImageOff className="w-6 h-6 text-gray-300" />
                      <span className="text-xs text-gray-400">Şəkil yox</span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900 text-sm">{ad.title}</h3>
                          {ad.is_vip && (
                            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide">
                              <Star className="w-2.5 h-2.5 fill-amber-900" /> VIP
                            </span>
                          )}
                          {ad.is_urgent && (
                            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide">
                              <Zap className="w-2.5 h-2.5 fill-white" /> Təcili
                            </span>
                          )}
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                            ad.status === 'approved' ? 'bg-emerald-100 text-emerald-700'
                            : ad.status === 'rejected' ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                          }`}>
                            {ad.status === 'approved' ? 'Təsdiqlənib' : ad.status === 'rejected' ? 'Rədd edilib' : 'Gözləyir'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {ad.category} · {ad.location}
                          {ad.profiles?.name ? ` · ${ad.profiles.name}` : ''}
                          {ad.phone ? ` · ${ad.phone}` : ''}
                        </p>
                        {/* Custom category highlight */}
                        {ad.category === 'Digər' && ad.custom_category && (
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className="flex items-center gap-1 bg-orange-50 border border-orange-200 text-orange-700 text-xs font-medium px-2 py-0.5 rounded-full">
                              <AlertTriangle className="w-3 h-3" />
                              Mal növü: {ad.custom_category}
                            </span>
                          </div>
                        )}
                        {ad.status === 'rejected' && ad.rejection_note && (
                          <div className="mt-1.5 flex items-start gap-1.5">
                            <MessageSquare className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-red-600 italic">"{ad.rejection_note}"</p>
                          </div>
                        )}
                        {ad.description && (
                          <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ad.description}</p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        {ad.price > 0 && (
                          <p className="font-bold text-emerald-700 text-sm">{ad.price.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼</p>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(ad.created_at).toLocaleDateString('az-AZ')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 pb-3 flex items-center gap-2 flex-wrap border-t border-gray-100 pt-3">
                  {ad.status !== 'approved' && (
                    <button
                      onClick={() => handleApprove(ad.id, true)}
                      disabled={!!busy}
                      className="flex items-center gap-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {busy === ad.id + '-approve' ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                      Təsdiqlə
                    </button>
                  )}
                  {ad.status !== 'rejected' && (
                    <button
                      onClick={() => handleReject(ad.id)}
                      disabled={!!busy}
                      className="flex items-center gap-1.5 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {busy === ad.id + '-reject' ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                      Rədd et
                    </button>
                  )}
                  {ad.status === 'approved' && (
                    <button
                      onClick={() => handleApprove(ad.id, false)}
                      disabled={!!busy}
                      className="flex items-center gap-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {busy === ad.id + '-approve' ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                      Ləğv et
                    </button>
                  )}

                  <button
                    onClick={() => handleVip(ad.id, !ad.is_vip)}
                    disabled={busy === ad.id + '-vip'}
                    className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                      ad.is_vip
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 font-semibold'
                        : 'bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-700'
                    }`}
                  >
                    {busy === ad.id + '-vip' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Star className="w-3 h-3" />}
                    {ad.is_vip ? 'VIP sil' : 'VIP et'}
                  </button>

                  <button
                    onClick={() => handleUrgent(ad.id, !ad.is_urgent)}
                    disabled={busy === ad.id + '-urgent'}
                    className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                      ad.is_urgent
                        ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white font-semibold'
                        : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                    }`}
                  >
                    {busy === ad.id + '-urgent' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                    {ad.is_urgent ? 'Təcili sil' : 'Təcili et'}
                  </button>

                  <button
                    onClick={() => handleBump(ad.id)}
                    disabled={!!busy}
                    className="flex items-center gap-1.5 text-xs font-medium bg-gray-100 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {busy === ad.id + '-bump' ? <Loader2 className="w-3 h-3 animate-spin" /> : <TrendingUp className="w-3 h-3" />}
                    Qabağa çək
                  </button>

                  {/* Promote custom category button */}
                  {ad.category === 'Digər' && ad.custom_category && !categories.includes(ad.custom_category) && (
                    <button
                      onClick={() => handlePromoteCustomCategory(ad.custom_category!)}
                      disabled={catBusy === 'promote-' + ad.custom_category}
                      className="flex items-center gap-1.5 text-xs font-medium bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      title="Bu mal növünü daimi kateqoriyaya çevir"
                    >
                      {catBusy === 'promote-' + ad.custom_category ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                      "{ad.custom_category}" kateqoriyaya əlavə et
                    </button>
                  )}
                  {ad.category === 'Digər' && ad.custom_category && categories.includes(ad.custom_category) && (
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                      <CheckCircle className="w-3 h-3" /> Kateqoriyaya əlavə edilib
                    </span>
                  )}

                  <button
                    onClick={() => handleDelete(ad.id)}
                    disabled={busy === ad.id + '-delete'}
                    className="flex items-center gap-1.5 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ml-auto"
                  >
                    {busy === ad.id + '-delete' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        </>}
      </div>
    </div>
  );
}


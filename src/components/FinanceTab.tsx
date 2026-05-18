import { useState, useMemo, useCallback } from 'react';
import {
  getPricingConfig, savePricingConfig, getAdminTransactions,
  type PricingConfig, type Transaction,
} from '../lib/ads';
import {
  DollarSign, ReceiptText, RefreshCw, Save, Loader2,
  ArrowUpRight, Download, CheckCircle, AlertCircle,
  TrendingUp, Crown, Star, Calendar, ChevronDown,
} from 'lucide-react';

/* ─── helpers ────────────────────────────────────────────────────────────── */
function startOfDay(d: Date) {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}
function endOfDay(d: Date) {
  const r = new Date(d);
  r.setHours(23, 59, 59, 999);
  return r;
}
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}
function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/* ─── service meta ────────────────────────────────────────────────────────── */
const SERVICE_META: Record<string, { label: string; cls: string; adType: string }> = {
  vip:          { label: 'VIP',          cls: 'bg-amber-100 text-amber-800 border-amber-200',     adType: 'Promosyon' },
  bump:         { label: 'Bump',         cls: 'bg-blue-100 text-blue-700 border-blue-200',         adType: 'Promosyon' },
  subscription: { label: 'Premium',      cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', adType: 'Abunəlik' },
  deposit:      { label: 'Balans',       cls: 'bg-gray-100 text-gray-600 border-gray-200',         adType: '—' },
};

function ServiceBadge({ type }: { type: string }) {
  const m = SERVICE_META[type] ?? { label: type, cls: 'bg-gray-100 text-gray-600 border-gray-200', adType: '—' };
  return (
    <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border ${m.cls}`}>
      {m.label}
    </span>
  );
}

/* ─── bar chart ───────────────────────────────────────────────────────────── */
interface DailyRevenue { date: string; total: number; premium: number; promo: number }

function RevenueChart({ data }: { data: DailyRevenue[] }) {
  const max = Math.max(...data.map((d) => d.total), 1);
  const [hovered, setHovered] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
        Bu dövr üçün data yoxdur
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Y-axis labels */}
      <div className="flex">
        <div className="flex flex-col justify-between text-right pr-3 text-[10px] text-gray-400 w-14 shrink-0" style={{ height: 160 }}>
          <span>{max.toFixed(0)} ₼</span>
          <span>{(max * 0.5).toFixed(0)} ₼</span>
          <span>0 ₼</span>
        </div>
        {/* Bars */}
        <div className="flex-1 relative" style={{ height: 160 }}>
          {/* Grid lines */}
          {[0, 0.5, 1].map((frac) => (
            <div
              key={frac}
              className="absolute left-0 right-0 border-t border-gray-100"
              style={{ bottom: `${frac * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end gap-0.5 px-0.5">
            {data.map((d, i) => {
              const totalH = (d.total / max) * 100;
              const premiumH = d.total > 0 ? (d.premium / d.total) * totalH : 0;
              const promoH = d.total > 0 ? (d.promo / d.total) * totalH : 0;
              const isHovered = hovered === i;
              return (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col justify-end cursor-pointer group relative"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{ height: '100%' }}
                >
                  {/* Tooltip */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-10 bg-gray-900 text-white text-[10px] rounded-lg px-2.5 py-2 whitespace-nowrap shadow-lg pointer-events-none">
                      <div className="font-semibold mb-1">{d.date}</div>
                      <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-emerald-400 inline-block" /> Premium: {d.premium.toFixed(2)} ₼</div>
                      <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-amber-400 inline-block" /> Promosyon: {d.promo.toFixed(2)} ₼</div>
                      <div className="font-bold mt-1 border-t border-white/20 pt-1">Cəmi: {d.total.toFixed(2)} ₼</div>
                    </div>
                  )}
                  {/* Stacked bar */}
                  <div
                    className={`w-full rounded-t overflow-hidden transition-all ${isHovered ? 'opacity-90' : 'opacity-75 group-hover:opacity-90'}`}
                    style={{ height: `${totalH}%`, minHeight: d.total > 0 ? 2 : 0 }}
                  >
                    {/* Premium slice (top) */}
                    <div className="bg-emerald-500 w-full" style={{ height: `${(premiumH / (totalH || 1)) * 100}%` }} />
                    {/* Promo slice */}
                    <div className="bg-amber-400 w-full" style={{ height: `${(promoH / (totalH || 1)) * 100}%` }} />
                    {/* Deposit/other (remaining) */}
                    <div className="bg-blue-300 w-full flex-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* X-axis labels */}
      <div className="flex mt-1 ml-14">
        <div className="flex-1 flex gap-0.5 px-0.5 overflow-hidden">
          {data.map((d, i) => (
            <div
              key={i}
              className="flex-1 text-center text-[9px] text-gray-400 overflow-hidden"
              title={d.date}
            >
              {data.length <= 15 ? d.date.slice(5) : (i % Math.ceil(data.length / 10) === 0 ? d.date.slice(5) : '')}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-emerald-500 inline-block" /> Premium</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-amber-400 inline-block" /> VIP / Bump</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-blue-300 inline-block" /> Balans</span>
      </div>
    </div>
  );
}

/* ─── quick-preset button ─────────────────────────────────────────────────── */
interface PresetBtnProps { label: string; active: boolean; onClick: () => void }
function PresetBtn({ label, active, onClick }: PresetBtnProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
        active
          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
          : 'border-gray-200 text-gray-600 hover:border-emerald-400 hover:text-emerald-700'
      }`}
    >
      {label}
    </button>
  );
}

/* ─── KPI card ────────────────────────────────────────────────────────────── */
interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  Icon: React.ElementType;
  iconCls: string;
  bgCls: string;
  valueCls: string;
}
function KpiCard({ label, value, sub, Icon, iconCls, bgCls, valueCls }: KpiCardProps) {
  return (
    <div className={`${bgCls} rounded-2xl p-5 border flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconCls}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <p className={`text-2xl font-black ${valueCls}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── main component ──────────────────────────────────────────────────────── */
type Preset = 'this-month' | 'last-month' | 'last-30' | 'custom';

interface Props {
  mode: 'pricing' | 'analytics';
  pricing: PricingConfig;
  pricingDraft: PricingConfig;
  financeLoading: boolean;
  financeError: string;
  financeSaving: string | null;
  transactions: Transaction[];
  txLoading: boolean;
  onPricingDraftChange: (key: keyof PricingConfig, val: number) => void;
  onSavePrice: (key: keyof PricingConfig) => void;
  onReloadTransactions: () => void;
  onClearError: () => void;
}

export default function FinanceTab({
  mode,
  pricing, pricingDraft, financeLoading, financeError, financeSaving,
  transactions, txLoading,
  onPricingDraftChange, onSavePrice, onReloadTransactions, onClearError,
}: Props) {
  const today = new Date();

  function presetRange(p: Preset): [Date, Date] {
    if (p === 'this-month') {
      return [new Date(today.getFullYear(), today.getMonth(), 1), today];
    }
    if (p === 'last-month') {
      const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const last  = new Date(today.getFullYear(), today.getMonth(), 0);
      return [first, last];
    }
    // last-30
    return [addDays(today, -29), today];
  }

  const [preset, setPreset]   = useState<Preset>('this-month');
  const [startStr, setStartStr] = useState(() => isoDate(presetRange('this-month')[0]));
  const [endStr, setEndStr]   = useState(() => isoDate(presetRange('this-month')[1]));
  const [exportToast, setExportToast] = useState(false);

  function applyPreset(p: Preset) {
    if (p === 'custom') { setPreset('custom'); return; }
    const [s, e] = presetRange(p);
    setPreset(p);
    setStartStr(isoDate(s));
    setEndStr(isoDate(e));
  }

  const startDate = useMemo(() => startOfDay(new Date(startStr + 'T00:00:00')), [startStr]);
  const endDate   = useMemo(() => endOfDay(new Date(endStr   + 'T00:00:00')), [endStr]);

  /* ── filtered transactions (only revenue = negative amount from the user's POV i.e. payments) */
  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const d = new Date(tx.created_at);
      return d >= startDate && d <= endDate;
    });
  }, [transactions, startDate, endDate]);

  /* ── KPIs ─────────────────────────────────────────────────────────────── */
  const revenueRows  = filtered.filter((t) => t.amount < 0); // payments out of user wallet
  const grossRevenue = revenueRows.reduce((s, t) => s + Math.abs(t.amount), 0);
  const premiumRev   = revenueRows.filter((t) => t.service_type === 'subscription').reduce((s, t) => s + Math.abs(t.amount), 0);
  const promoRev     = revenueRows.filter((t) => t.service_type === 'vip' || t.service_type === 'bump').reduce((s, t) => s + Math.abs(t.amount), 0);
  const txCount      = revenueRows.length;

  /* ── daily chart data ─────────────────────────────────────────────────── */
  const chartData = useMemo((): DailyRevenue[] => {
    const map: Record<string, DailyRevenue> = {};
    let cur = startOfDay(new Date(startStr + 'T00:00:00'));
    const end = endOfDay(new Date(endStr + 'T00:00:00'));
    // Limit to 60 days for readability
    const dayCount = Math.min(Math.round((end.getTime() - cur.getTime()) / 86400000) + 1, 60);
    for (let i = 0; i < dayCount; i++) {
      const key = isoDate(cur);
      map[key] = { date: key, total: 0, premium: 0, promo: 0 };
      cur = addDays(cur, 1);
    }
    revenueRows.forEach((tx) => {
      const key = isoDate(new Date(tx.created_at));
      if (map[key]) {
        const amt = Math.abs(tx.amount);
        map[key].total += amt;
        if (tx.service_type === 'subscription') map[key].premium += amt;
        else if (tx.service_type === 'vip' || tx.service_type === 'bump') map[key].promo += amt;
      }
    });
    return Object.values(map);
  }, [revenueRows, startStr, endStr]);

  /* ── CSV export ───────────────────────────────────────────────────────── */
  const handleExport = useCallback(() => {
    const header = ['Tranzaksiya ID', 'İstifadəçi', 'Telefon', 'Xidmət', 'Elan Tipi', 'Məbləğ (₼)', 'Tarix/Saat'];
    const rows = filtered.map((tx) => [
      tx.id,
      tx.user_name || '—',
      tx.user_phone || '—',
      SERVICE_META[tx.service_type]?.label ?? tx.service_type,
      SERVICE_META[tx.service_type]?.adType ?? '—',
      Math.abs(tx.amount).toFixed(2),
      new Date(tx.created_at).toLocaleString('az-AZ'),
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `maliyye-hesabat-${startStr}-${endStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportToast(true);
    setTimeout(() => setExportToast(false), 3000);
  }, [filtered, startStr, endStr]);

  const fmt = (n: number) => n.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      {/* Export success toast */}
      {exportToast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-4 py-3 rounded-xl shadow-lg animate-in slide-in-from-right-4">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          CSV faylı yükləndi!
        </div>
      )}

      {/* Error */}
      {financeError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{financeError}</span></div>
          <button onClick={onClearError} className="shrink-0 text-red-400 hover:text-red-600 font-bold">✕</button>
        </div>
      )}

      {/* ── Date Range Filter ─────────────────────────────────────────────── */}
      {mode === 'analytics' && <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-gray-900 text-sm">Tarix Filtri</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Presets */}
          <div className="flex gap-2 flex-wrap">
            <PresetBtn label="Bu ay"     active={preset === 'this-month'} onClick={() => applyPreset('this-month')} />
            <PresetBtn label="Keçən ay"  active={preset === 'last-month'} onClick={() => applyPreset('last-month')} />
            <PresetBtn label="Son 30 gün" active={preset === 'last-30'}  onClick={() => applyPreset('last-30')}    />
            <PresetBtn label="Fərdi"     active={preset === 'custom'}    onClick={() => applyPreset('custom')}     />
          </div>
          <div className="h-5 w-px bg-gray-200 hidden sm:block" />
          {/* Date pickers */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <input
                type="date"
                value={startStr}
                max={endStr}
                onChange={(e) => { setStartStr(e.target.value); setPreset('custom'); }}
                className="pl-3 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white appearance-none"
              />
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <span className="text-gray-400 text-sm">—</span>
            <div className="relative">
              <input
                type="date"
                value={endStr}
                min={startStr}
                max={isoDate(today)}
                onChange={(e) => { setEndStr(e.target.value); setPreset('custom'); }}
                className="pl-3 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white appearance-none"
              />
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>}

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      {mode === 'analytics' && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Ümumi Dövriyyə"
          value={`${fmt(grossRevenue)} ₼`}
          sub={`${txCount} əməliyyat`}
          Icon={DollarSign}
          iconCls="bg-emerald-100 text-emerald-700"
          bgCls="bg-white border-gray-200"
          valueCls="text-emerald-700"
        />
        <KpiCard
          label="Premium Qazanc"
          value={`${fmt(premiumRev)} ₼`}
          sub={`${filtered.filter((t) => t.service_type === 'subscription').length} abunəlik`}
          Icon={Crown}
          iconCls="bg-amber-100 text-amber-700"
          bgCls="bg-white border-gray-200"
          valueCls="text-amber-700"
        />
        <KpiCard
          label="Elan Promosyon"
          value={`${fmt(promoRev)} ₼`}
          sub={`${filtered.filter((t) => t.service_type === 'vip' || t.service_type === 'bump').length} xidmət`}
          Icon={Star}
          iconCls="bg-blue-100 text-blue-700"
          bgCls="bg-white border-gray-200"
          valueCls="text-blue-700"
        />
        <KpiCard
          label="Yüklənən Balans"
          value={`${fmt(filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0))} ₼`}
          sub={`${filtered.filter((t) => t.amount > 0).length} depozit`}
          Icon={TrendingUp}
          iconCls="bg-gray-100 text-gray-600"
          bgCls="bg-white border-gray-200"
          valueCls="text-gray-700"
        />
      </div>}

      {/* ── Revenue Chart ─────────────────────────────────────────────────── */}
      {mode === 'analytics' && <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-gray-900">Gündəlik Dövriyyə</h3>
          </div>
          <span className="text-xs text-gray-400 font-medium">
            {startStr} — {endStr}
          </span>
        </div>
        {txLoading ? (
          <div className="h-48 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
          </div>
        ) : (
          <RevenueChart data={chartData} />
        )}
      </div>}

      {/* ── Transaction Log Table ─────────────────────────────────────────── */}
      {mode === 'analytics' && <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-gray-900">Tranzaksiya Jurnalı</h3>
            {!txLoading && (
              <span className="text-xs bg-gray-100 text-gray-600 font-semibold px-2 py-0.5 rounded-full">{filtered.length}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Excel-ə çıxart (CSV)
            </button>
            <button
              onClick={onReloadTransactions}
              className="p-1.5 border border-gray-200 rounded-lg text-gray-500 hover:text-gray-900 hover:border-gray-300 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {txLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <ReceiptText className="w-10 h-10 mx-auto mb-3 text-gray-200" />
            <p className="text-sm font-medium">Bu dövr üçün əməliyyat yoxdur</p>
            <p className="text-xs mt-1">Tarix aralığını dəyişdirin</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Tranzaksiya ID</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">İstifadəçi</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Elan Tipi</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Xidmət</th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Məbləğ (₼)</th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Tarix / Saat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((tx) => {
                  const meta = SERVICE_META[tx.service_type];
                  const isRevenue = tx.amount < 0;
                  const isDeposit = tx.amount > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50/60 transition-colors">
                      {/* ID */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-[11px] text-gray-400">{tx.id.slice(0, 8)}…</span>
                      </td>
                      {/* User */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800 text-xs">{tx.user_name || '—'}</p>
                        {tx.user_phone && <p className="text-gray-400 text-[11px] mt-0.5">{tx.user_phone}</p>}
                      </td>
                      {/* Ad type */}
                      <td className="px-4 py-3">
                        <span className="text-xs text-gray-600">{meta?.adType ?? '—'}</span>
                      </td>
                      {/* Service */}
                      <td className="px-4 py-3">
                        <ServiceBadge type={tx.service_type} />
                        {tx.description && (
                          <p className="text-[11px] text-gray-400 mt-0.5 max-w-[160px] truncate">{tx.description}</p>
                        )}
                      </td>
                      {/* Amount */}
                      <td className="px-4 py-3 text-right">
                        <span className={`inline-flex items-center gap-0.5 font-bold text-sm ${
                          isRevenue ? 'text-red-600' : isDeposit ? 'text-emerald-700' : 'text-gray-500'
                        }`}>
                          <ArrowUpRight className={`w-3 h-3 ${isRevenue ? 'rotate-180' : ''}`} />
                          {Math.abs(tx.amount).toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
                        </span>
                      </td>
                      {/* Date */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="text-xs text-gray-700">{new Date(tx.created_at).toLocaleDateString('az-AZ')}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {new Date(tx.created_at).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>}

      {/* ── Pricing Config ────────────────────────────────────────────────── */}
      {mode === 'pricing' && <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-gray-900">Dinamik Qiymətlər</h3>
        </div>
        {financeLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>
        ) : (
          <div className="space-y-3">
            {([
              { key: 'vip_daily_price',             label: 'VIP Gündəlik Qiymət',        sublabel: 'Elanın VIP statusu üçün gündəlik ödəniş' },
              { key: 'announcement_bump_price',      label: 'Elanı Qabağa Çəkmə Qiyməti', sublabel: 'Elanı başa qaytarmaq üçün ödəniş' },
              { key: 'premium_subscription_monthly', label: 'Premium Abunəlik (aylıq)',    sublabel: 'Aylıq premium hesab abunəliyi' },
            ] as { key: keyof PricingConfig; label: string; sublabel: string }[]).map(({ key, label, sublabel }) => (
              <div key={key} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.50"
                      value={pricingDraft[key]}
                      onChange={(e) => onPricingDraftChange(key, parseFloat(e.target.value) || 0)}
                      className="w-28 pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium pointer-events-none">₼</span>
                  </div>
                  <button
                    onClick={() => onSavePrice(key)}
                    disabled={financeSaving === key || pricingDraft[key] === pricing[key]}
                    className="flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    {financeSaving === key ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Saxla
                  </button>
                  {pricingDraft[key] !== pricing[key] && financeSaving !== key && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title="Saxlanılmamış dəyişiklik" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
}

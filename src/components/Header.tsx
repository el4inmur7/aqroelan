import { useState } from 'react';
import { Menu, X, Sprout, LogOut, ShieldCheck, LayoutList, ShoppingBag, ShoppingCart, Tractor, Wallet, Plus, Crown } from 'lucide-react';
import { signOut } from '../lib/auth';
import type { User } from '@supabase/supabase-js';
import type { AdType } from '../lib/ads';

const TYPE_TABS: { type: AdType; label: string; Icon: React.ElementType; cls: string; activeCls: string }[] = [
  {
    type: 'sale',
    label: 'Satılır',
    Icon: ShoppingBag,
    cls: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
    activeCls: 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-200',
  },
  {
    type: 'request',
    label: 'Alınır',
    Icon: ShoppingCart,
    cls: 'border-blue-200 text-blue-700 hover:bg-blue-50',
    activeCls: 'bg-blue-500 border-blue-500 text-white shadow-sm shadow-blue-200',
  },
  {
    type: 'rental',
    label: 'İcarə',
    Icon: Tractor,
    cls: 'border-orange-200 text-orange-700 hover:bg-orange-50',
    activeCls: 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-200',
  },
];

interface HeaderProps {
  onAuthClick: () => void;
  onAddListing: () => void;
  onAdmin?: () => void;
  onMyAds?: () => void;
  onTopUp?: () => void;
  onPremium?: () => void;
  user: User | null;
  onSignOut: () => void;
  activeType: AdType | null;
  onTypeFilter: (type: AdType | null) => void;
  balance: number | null;
  isPremium?: boolean;
}

export default function Header({ onAuthClick, onAddListing, onAdmin, onMyAds, onTopUp, onPremium, user, activeType, onTypeFilter, balance, isPremium }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleTab(type: AdType) {
    onTypeFilter(activeType === type ? null : type);
    setMobileOpen(false);
    setTimeout(() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <a href="#" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight">
              Aqro<span className="text-emerald-600">Elan</span>
            </span>
          </a>

          {/* Three type tabs — desktop */}
          <nav className="hidden md:flex items-center gap-1.5">
            {TYPE_TABS.map(({ type, label, Icon, cls, activeCls }) => {
              const isActive = activeType === type;
              return (
                <button
                  key={type}
                  onClick={() => handleTab(type)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-sm font-semibold transition-all ${isActive ? activeCls : cls}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {onAdmin && (
              <button onClick={onAdmin} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors">
                <ShieldCheck className="w-4 h-4" /> Admin Panel
              </button>
            )}
            {onMyAds && (
              <button onClick={onMyAds} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-emerald-700 transition-colors">
                <LayoutList className="w-4 h-4" /> Mənim Elanlarım
              </button>
            )}
            {balance !== null && (
              <div className="flex items-center gap-2">
                {/* Premium badge or upgrade button */}
                {isPremium ? (
                  <span className="flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 text-xs font-extrabold px-2.5 py-1.5 rounded-lg shadow-sm shadow-amber-200 uppercase tracking-wide">
                    <Crown className="w-3 h-3" /> Premium
                  </span>
                ) : onPremium ? (
                  <button
                    onClick={onPremium}
                    className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <Crown className="w-3 h-3" /> Premium-a Keç
                  </button>
                ) : null}

                {/* Balance chip + topup */}
                <div className="flex items-center rounded-lg overflow-hidden border border-emerald-200 bg-emerald-50">
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                    <Wallet className="w-3.5 h-3.5" />
                    {balance.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
                  </div>
                  {onTopUp && (
                    <button
                      onClick={onTopUp}
                      className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors border-l border-emerald-500"
                    >
                      <Plus className="w-3 h-3" /> Artır
                    </button>
                  )}
                </div>
              </div>
            )}
            {user ? (
              <>
                <button onClick={onAddListing} className="text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg transition-colors">
                  + Elan yerləşdir
                </button>
                <button onClick={() => signOut()} className="p-2 text-gray-500 hover:text-gray-900 transition-colors" title="Çıxış">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button onClick={onAuthClick} className="text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 transition-colors">
                  Daxil ol
                </button>
                <button onClick={onAddListing} className="text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg transition-colors">
                  + Elan yerləşdir
                </button>
              </>
            )}
          </div>

          <button className="md:hidden p-2 text-gray-600 shrink-0" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-4 space-y-3">
            {/* Type tabs grid */}
            <div className="grid grid-cols-3 gap-2">
              {TYPE_TABS.map(({ type, label, Icon, cls, activeCls }) => {
                const isActive = activeType === type;
                return (
                  <button
                    key={type}
                    onClick={() => handleTab(type)}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-semibold transition-all ${isActive ? activeCls : cls}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2">
              {balance !== null && (
                <div className="space-y-2">
                  {/* Premium row */}
                  {isPremium ? (
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-300 rounded-xl">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-extrabold text-amber-800 uppercase tracking-wide">Premium Aktiv</span>
                    </div>
                  ) : onPremium ? (
                    <button
                      onClick={() => { onPremium(); setMobileOpen(false); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-300 rounded-xl text-left hover:bg-amber-100 transition-colors"
                    >
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-bold text-amber-800">Premium-a Keç</span>
                    </button>
                  ) : null}

                  {/* Balance row */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-700">Balans:</span>
                      <span className="text-sm font-bold text-emerald-800">
                        {balance.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼
                      </span>
                    </div>
                    {onTopUp && (
                      <button
                        onClick={() => { onTopUp(); setMobileOpen(false); }}
                        className="flex items-center gap-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded-lg transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Artır
                      </button>
                    )}
                  </div>
                </div>
              )}
              {!user && (
                <button onClick={() => { onAuthClick(); setMobileOpen(false); }} className="w-full text-sm text-gray-700 px-4 py-2 text-left">
                  Daxil ol
                </button>
              )}
              <button onClick={() => { onAddListing(); setMobileOpen(false); }} className="w-full text-sm font-semibold text-white bg-emerald-600 px-4 py-2 rounded-lg text-left">
                + Elan yerləşdir
              </button>
              {onMyAds && (
                <button onClick={() => { onMyAds(); setMobileOpen(false); }} className="w-full text-sm text-gray-700 px-4 py-2 text-left flex items-center gap-1.5">
                  <LayoutList className="w-4 h-4" /> Mənim Elanlarım
                </button>
              )}
              {onAdmin && (
                <button onClick={() => { onAdmin(); setMobileOpen(false); }} className="w-full text-sm text-gray-700 px-4 py-2 text-left flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Admin Panel
                </button>
              )}
              {user && (
                <button onClick={() => signOut()} className="w-full text-sm text-red-600 px-4 py-2 text-left flex items-center gap-1.5">
                  <LogOut className="w-4 h-4" /> Çıxış
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

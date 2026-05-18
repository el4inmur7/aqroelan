import { useState, useEffect } from 'react';
import AuthProvider from './components/AuthProvider';
import { useAuth } from './lib/auth-context';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import AuthForm from './components/AuthForm';
import AddListingForm from './components/AddListingForm';
import AdminDashboard from './components/AdminDashboard';
import MyAds from './components/MyAds';
import TopUpModal from './components/TopUpModal';
import PremiumModal from './components/PremiumModal';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import { Loader2 } from 'lucide-react';
import type { AdType } from './lib/ads';
import { getMyProfile, getPricingConfig } from './lib/ads';

type View = 'landing' | 'add-listing' | 'admin' | 'my-ads';

function AppContent() {
  const { user, loading, isAdmin } = useAuth();
  const [view, setView] = useState<View>('landing');
  const [showAuth, setShowAuth] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showPremium, setShowPremium] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [activeType, setActiveType] = useState<AdType | null>(null);
  const [pendingAdType, setPendingAdType] = useState<AdType>('sale');
  const [balance, setBalance] = useState<number>(0);
  const [isPremium, setIsPremium] = useState(false);
  const [premiumUntil, setPremiumUntil] = useState<string | null>(null);
  const [premiumPrice, setPremiumPrice] = useState(25);

  useEffect(() => {
    if (user) {
      getMyProfile().then((p) => {
        if (p) {
          setBalance(p.balance);
          setIsPremium(p.is_premium);
          setPremiumUntil(p.premium_until);
        }
      }).catch(() => {});
      getPricingConfig().then((c) => setPremiumPrice(c.premium_subscription_monthly)).catch(() => {});
    } else {
      setBalance(0);
      setIsPremium(false);
      setPremiumUntil(null);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  function handleBalanceChange(newBalance: number) {
    setBalance(newBalance);
  }

  function handlePremiumSuccess(newBalance: number) {
    setBalance(newBalance);
    setIsPremium(true);
    const until = new Date();
    until.setDate(until.getDate() + 30);
    setPremiumUntil(until.toISOString());
    setShowPremium(false);
  }

  if (view === 'add-listing') {
    if (!user) { setView('landing'); setShowAuth(true); return null; }
    return (
      <AddListingForm
        onBack={() => setView('landing')}
        initialAdType={pendingAdType}
        onSuccess={(submittedType) => {
          setActiveType(submittedType);
          setView('landing');
          setTimeout(() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }), 100);
        }}
      />
    );
  }

  if (view === 'admin' && isAdmin) {
    return <AdminDashboard onGoHome={() => setView('landing')} />;
  }

  if (view === 'my-ads') {
    if (!user) { setView('landing'); setShowAuth(true); return null; }
    return (
      <>
        {showTopUp && (
          <TopUpModal
            onClose={() => setShowTopUp(false)}
            onSuccess={(nb) => { handleBalanceChange(nb); setShowTopUp(false); }}
          />
        )}
        {showPremium && (
          <PremiumModal
            price={premiumPrice}
            currentBalance={balance}
            isPremium={isPremium}
            premiumUntil={premiumUntil}
            onClose={() => setShowPremium(false)}
            onSuccess={handlePremiumSuccess}
            onTopUp={() => { setShowPremium(false); setShowTopUp(true); }}
          />
        )}
        <MyAds
          onBack={() => setView('landing')}
          onAddListing={() => { setPendingAdType('sale'); setView('add-listing'); }}
          onBalanceChange={handleBalanceChange}
          currentBalance={balance}
          onTopUp={() => setShowTopUp(true)}
          onPremium={() => setShowPremium(true)}
          isPremium={isPremium}
        />
      </>
    );
  }

  function openAddListing(type?: AdType) {
    if (!user) { setShowAuth(true); return; }
    setPendingAdType(type ?? activeType ?? 'sale');
    setView('add-listing');
  }

  function handleTypeFilter(type: AdType | null) {
    setActiveType(type);
    setTimeout(() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  return (
    <div className="min-h-screen bg-white">
      {showAuth && (
        <AuthForm
          onClose={() => setShowAuth(false)}
          onSuccess={() => { setShowAuth(false); setView('add-listing'); }}
        />
      )}
      {showTopUp && (
        <TopUpModal
          onClose={() => setShowTopUp(false)}
          onSuccess={(nb) => { handleBalanceChange(nb); setShowTopUp(false); }}
        />
      )}
      {showPremium && (
        <PremiumModal
          price={premiumPrice}
          currentBalance={balance}
          isPremium={isPremium}
          premiumUntil={premiumUntil}
          onClose={() => setShowPremium(false)}
          onSuccess={handlePremiumSuccess}
          onTopUp={() => { setShowPremium(false); setShowTopUp(true); }}
        />
      )}
      <Header
        onAuthClick={() => setShowAuth(true)}
        onAddListing={() => openAddListing()}
        onAdmin={isAdmin ? () => setView('admin') : undefined}
        onMyAds={user ? () => setView('my-ads') : undefined}
        onTopUp={user ? () => setShowTopUp(true) : undefined}
        onPremium={user ? () => setShowPremium(true) : undefined}
        user={user}
        onSignOut={() => {}}
        activeType={activeType}
        onTypeFilter={handleTypeFilter}
        balance={user ? balance : null}
        isPremium={isPremium}
      />
      <Hero
        onSell={() => openAddListing('sale')}
        onRequest={() => { setActiveType('request'); setTimeout(() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
        onRental={() => { setActiveType('rental'); setTimeout(() => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
      />
      <Features onAddListing={() => openAddListing()} activeType={activeType} />
      <FAQ />
      <Footer onTerms={() => setShowTerms(true)} onPrivacy={() => setShowPrivacy(true)} />
      {showTerms && <TermsOfService onClose={() => setShowTerms(false)} />}
      {showPrivacy && <PrivacyPolicy onClose={() => setShowPrivacy(false)} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

import { useState, useCallback } from 'react';
import { Check, RefreshCcw, Zap, Tag } from 'lucide-react';
import { Toaster, toast } from 'sonner';

// ─── Pricing data ─────────────────────────────────────────────────────────────

type Pack = {
  id: string;
  credits: number;
  originalPrice: number;
  salePrice: number;
  discount: number;
  creditsPerDollar: number;
  isBestValue?: boolean;
  isMostPopular?: boolean;
  highlights: string[];
};

const PACKS: Pack[] = [
  {
    id: 'scale',
    credits: 10_000,
    originalPrice: 600,
    salePrice: 330,
    discount: 45,
    creditsPerDollar: 30,
    isBestValue: true,
    highlights: [
      'Up to 5,000 image generations',
      'Up to 1,666 Kling 3.0 video generations',
    ],
  },
  {
    id: 'pro',
    credits: 5_000,
    originalPrice: 300,
    salePrice: 175,
    discount: 42,
    creditsPerDollar: 28,
    isMostPopular: true,
    highlights: [
      'Up to 2,500 image generations',
      'Up to 833 Kling 3.0 video generations',
    ],
  },
  {
    id: 'growth',
    credits: 2_500,
    originalPrice: 150,
    salePrice: 95,
    discount: 37,
    creditsPerDollar: 26,
    highlights: [
      'Up to 1,250 image generations',
      'Up to 416 Kling 3.0 video generations',
    ],
  },
  {
    id: 'basic',
    credits: 1_000,
    originalPrice: 60,
    salePrice: 44,
    discount: 27,
    creditsPerDollar: 22,
    highlights: [
      'Up to 500 image generations',
      'Up to 166 Kling 3.0 video generations',
    ],
  },
  {
    id: 'starter',
    credits: 500,
    originalPrice: 30,
    salePrice: 25,
    discount: 17,
    creditsPerDollar: 20,
    highlights: [
      'Up to 250 image generations',
      'Up to 83 Kling 3.0 video generations',
    ],
  },
];

const SLIDER_STEPS = [10_000, 12_000, 14_000, 16_000, 18_000, 20_000];
const BASE_CREDITS = 10_000;
const BASE_SALE = 330;
const BASE_ORIG = 600;

function sliderPrice(credits: number) {
  const ratio = credits / BASE_CREDITS;
  return {
    sale: Math.round(BASE_SALE * ratio),
    original: Math.round(BASE_ORIG * ratio),
  };
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function CreditsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path d="M11.8525 4.21651L11.7221 3.2387C11.6906 3.00226 11.4889 2.82568 11.2504 2.82568C11.0118 2.82568 10.8102 3.00226 10.7786 3.23869L10.6483 4.21651C10.2658 7.0847 8.00939 9.34115 5.14119 9.72358L4.16338 9.85396C3.92694 9.88549 3.75037 10.0872 3.75037 10.3257C3.75037 10.5642 3.92694 10.7659 4.16338 10.7974L5.14119 10.9278C8.00938 11.3102 10.2658 13.5667 10.6483 16.4349L10.7786 17.4127C10.8102 17.6491 11.0118 17.8257 11.2504 17.8257C11.4889 17.8257 11.6906 17.6491 11.7221 17.4127L11.8525 16.4349C12.2349 13.5667 14.4913 11.3102 17.3595 10.9278L18.3374 10.7974C18.5738 10.7659 18.7504 10.5642 18.7504 10.3257C18.7504 10.0872 18.5738 9.88549 18.3374 9.85396L17.3595 9.72358C14.4913 9.34115 12.2349 7.0847 11.8525 4.21651Z" />
      <path d="M4.6519 14.7568L4.82063 14.2084C4.84491 14.1295 4.91781 14.0757 5.00037 14.0757C5.08292 14.0757 5.15582 14.1295 5.1801 14.2084L5.34883 14.7568C5.56525 15.4602 6.11587 16.0108 6.81925 16.2272L7.36762 16.3959C7.44652 16.4202 7.50037 16.4931 7.50037 16.5757C7.50037 16.6582 7.44652 16.7311 7.36762 16.7554L6.81926 16.9241C6.11587 17.1406 5.56525 17.6912 5.34883 18.3946L5.1801 18.9429C5.15582 19.0218 5.08292 19.0757 5.00037 19.0757C4.91781 19.0757 4.84491 19.0218 4.82063 18.9429L4.65191 18.3946C4.43548 17.6912 3.88486 17.1406 3.18147 16.9241L2.63311 16.7554C2.55421 16.7311 2.50037 16.6582 2.50037 16.5757C2.50037 16.4931 2.55421 16.4202 2.63311 16.3959L3.18148 16.2272C3.88486 16.0108 4.43548 15.4602 4.6519 14.7568Z" />
    </svg>
  );
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────

function TabBar({ active, onChange }: { active: string; onChange: (t: string) => void }) {
  const tabs = [
    { id: 'upgrade', label: 'Upgrade Plan', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'topup', label: 'Top-up Credits', icon: <CreditsIcon className="w-3.5 h-3.5" /> },
    { id: 'concurrency', label: 'Buy Concurrency', icon: <RefreshCcw className="w-3.5 h-3.5" /> },
  ];
  return (
    <div className="flex items-center gap-1 p-1 rounded-full border backdrop-blur-md w-fit mx-auto"
      style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.08)' }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer"
          style={active === t.id
            ? { background: '#fff', color: '#0d0d0d' }
            : { color: 'rgba(255,255,255,0.5)' }
          }
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── Auto-refill banner ───────────────────────────────────────────────────────

function AutoRefillBanner() {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3 rounded-2xl border"
      style={{ background: 'rgba(46,226,77,0.07)', borderColor: 'rgba(46,226,77,0.2)' }}>
      <div className="flex items-center gap-2.5">
        <RefreshCcw className="w-4 h-4 shrink-0" style={{ color: '#2ee24d' }} />
        <span className="text-[13px] font-medium" style={{ color: '#2ee24d' }}>
          Enable credits auto-refill &amp; keep your workflow uninterrupted
        </span>
      </div>
      <button className="shrink-0 text-[12px] font-bold px-4 py-1.5 rounded-lg border text-white hover:bg-white/10 transition-colors cursor-pointer"
        style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
        Set up
      </button>
    </div>
  );
}

// ─── Best Value slider card ───────────────────────────────────────────────────

function BestValueCard({ onPurchase }: { onPurchase: (credits: number, price: number) => void }) {
  const pack = PACKS[0];
  const [sliderIndex, setSliderIndex] = useState(0);
  const selectedCredits = SLIDER_STEPS[sliderIndex];
  const { sale, original } = sliderPrice(selectedCredits);

  return (
    <div className="relative rounded-3xl p-6 overflow-hidden transition-all duration-300"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(139,123,255,0.35)',
        boxShadow: '0 0 60px rgba(79,59,214,0.2), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}>
      {/* Ambient glow */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(79,59,214,0.25) 0%, transparent 70%)' }} />

      <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6">
        {/* Left */}
        <div>
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h2 className="text-[28px] font-extrabold tracking-tight text-white">
              {selectedCredits.toLocaleString()} credits
            </h2>
            <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}>
              <CreditsIcon className="w-3 h-3" />
              $1 = {pack.creditsPerDollar} credits
            </span>
          </div>

          <div className="space-y-1.5 mb-5">
            {pack.highlights.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }} />
                {h}
              </div>
            ))}
          </div>

          {/* Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              {SLIDER_STEPS.map((step, i) => (
                <button key={step} onClick={() => setSliderIndex(i)}
                  className="text-[11px] font-bold transition-colors cursor-pointer"
                  style={{ color: i === sliderIndex ? '#fff' : 'rgba(255,255,255,0.3)' }}>
                  {`${step / 1000}k`}
                </button>
              ))}
            </div>
            <div className="relative h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
                style={{
                  width: `${(sliderIndex / (SLIDER_STEPS.length - 1)) * 100}%`,
                  background: 'linear-gradient(90deg, #8b7bff, #4f3bd6)',
                }} />
              <input type="range" min={0} max={SLIDER_STEPS.length - 1} step={1} value={sliderIndex}
                onChange={(e) => setSliderIndex(Number(e.target.value))}
                className="absolute inset-0 w-full h-full cursor-pointer opacity-0" />
              <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-lg border-2 transition-all duration-300 pointer-events-none"
                style={{
                  left: `calc(${(sliderIndex / (SLIDER_STEPS.length - 1)) * 100}% - 8px)`,
                  borderColor: '#8b7bff',
                }} />
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col items-start lg:items-end justify-between gap-4 lg:min-w-[200px]">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#2ee24d', color: '#000' }}>
              <Tag className="w-3 h-3" />
              Best Value
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255,62,138,0.15)', color: '#ff3e8a' }}>
              -{pack.discount}%
            </span>
          </div>

          <div className="text-right">
            <div className="flex items-baseline gap-2 justify-end">
              <span className="text-[16px]" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'line-through' }}>${original}</span>
              <span className="text-[38px] font-extrabold text-white leading-none">${sale}</span>
            </div>
          </div>

          <button onClick={() => onPurchase(selectedCredits, sale)}
            className="w-full lg:w-auto px-8 py-3 rounded-xl text-[15px] font-extrabold text-black transition-all duration-200 hover:brightness-110 active:scale-[0.98] cursor-pointer"
            style={{ background: '#2ee24d', boxShadow: '0 4px 24px rgba(46,226,77,0.35)' }}>
            Purchase
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Most Popular card ────────────────────────────────────────────────────────

function MostPopularCard({ pack, onPurchase }: { pack: Pack; onPurchase: (credits: number, price: number) => void }) {
  return (
    <div className="relative rounded-2xl px-6 py-5 transition-all duration-300"
      style={{
        background: 'rgba(46,226,77,0.05)',
        border: '1px solid rgba(46,226,77,0.3)',
        boxShadow: '0 0 40px rgba(46,226,77,0.08), inset 0 1px 0 rgba(255,255,255,0.04)',
      }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <span className="text-[22px] font-extrabold text-white">{pack.credits.toLocaleString()} Credits</span>
            <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}>
              <CreditsIcon className="w-3 h-3" />
              $1 = {pack.creditsPerDollar} credits
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#ff3e8a', color: '#fff' }}>
              Most Popular
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(255,62,138,0.15)', color: '#ff3e8a' }}>
              -{pack.discount}%
            </span>
          </div>
          <div className="space-y-1">
            {pack.highlights.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-[12px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
                <Check className="w-3 h-3 shrink-0" style={{ color: 'rgba(255,255,255,0.25)' }} />
                {h}
              </div>
            ))}
          </div>
        </div>
        <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[14px]" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'line-through' }}>${pack.originalPrice}</span>
            <span className="text-[28px] font-extrabold text-white">${pack.salePrice}</span>
          </div>
          <button onClick={() => onPurchase(pack.credits, pack.salePrice)}
            className="px-6 py-2.5 rounded-xl text-[14px] font-bold text-[#0d0d0d] bg-white hover:bg-white/90 transition-all duration-200 active:scale-[0.98] shrink-0 cursor-pointer">
            Purchase
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Standard pack row ────────────────────────────────────────────────────────

function PackRow({ pack, onPurchase }: { pack: Pack; onPurchase: (credits: number, price: number) => void }) {
  return (
    <div className="rounded-2xl px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all duration-200"
      style={{
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid rgba(255,255,255,0.07)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
      }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <span className="text-[20px] font-extrabold text-white">{pack.credits.toLocaleString()} Credits</span>
          <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)' }}>
            <CreditsIcon className="w-3 h-3" />
            $1 = {pack.creditsPerDollar} credits
          </span>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(255,62,138,0.12)', color: '#ff3e8a' }}>
            -{pack.discount}%
          </span>
        </div>
        <div className="space-y-1">
          {pack.highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-2 text-[12px]" style={{ color: 'rgba(255,255,255,0.4)' }}>
              <Check className="w-3 h-3 shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }} />
              {h}
            </div>
          ))}
        </div>
      </div>
      <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-2">
        <div className="flex items-baseline gap-2">
          <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.3)', textDecoration: 'line-through' }}>${pack.originalPrice}</span>
          <span className="text-[24px] font-extrabold text-white">${pack.salePrice}</span>
        </div>
        <button onClick={() => onPurchase(pack.credits, pack.salePrice)}
          className="px-6 py-2.5 rounded-xl text-[13px] font-bold text-[#0d0d0d] bg-white hover:bg-white/90 transition-all duration-200 active:scale-[0.98] shrink-0 cursor-pointer">
          Purchase
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TopUp() {
  const [activeTab, setActiveTab] = useState('topup');

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
    if (tab === 'upgrade') toast.info('Redirecting to plan upgrade…');
  }, []);

  function handlePurchase(credits: number, price: number) {
    toast.success(`${credits.toLocaleString()} credits — $${price} · Checkout coming soon!`);
  }

  const standardPacks = PACKS.filter((p) => !p.isBestValue && !p.isMostPopular);
  const mostPopular = PACKS.find((p) => p.isMostPopular)!;

  return (
    <div className="min-h-screen text-white relative overflow-hidden" style={{ background: '#0a0a0f' }}>
      <Toaster richColors position="top-center" />

      {/* Background orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(79,59,214,0.4) 0%, transparent 65%)' }} />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, rgba(46,226,77,0.35) 0%, transparent 65%)' }} />
        <div className="absolute -bottom-20 left-1/3 w-[400px] h-[400px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, rgba(139,123,255,0.5) 0%, transparent 65%)' }} />
      </div>

      {/* Header bar */}
      <header className="relative flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #8b7bff, #4f3bd6)' }}>
            <CreditsIcon className="w-4 h-4 text-white" />
          </div>
          <span className="text-[15px] font-black tracking-wide text-white">KORSOLA</span>
        </div>
        <a href="https://korsola.ai" target="_blank" rel="noopener noreferrer"
          className="text-[12px] font-semibold px-4 py-1.5 rounded-full border text-white/60 hover:text-white transition-colors"
          style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
          Back to app →
        </a>
      </header>

      <div className="relative max-w-[860px] mx-auto px-4 sm:px-6 pb-24 pt-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-[40px] sm:text-[54px] font-black tracking-tight leading-none mb-3 text-white"
            style={{ fontFamily: "'Manrope', sans-serif" }}>
            UPGRADE OR BUY CREDITS
          </h1>
          <p className="text-[15px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Choose a higher plan for increased limits, or add extra credits
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-7">
          <TabBar active={activeTab} onChange={handleTabChange} />
        </div>

        {/* Auto-refill banner */}
        <div className="mb-8">
          <AutoRefillBanner />
        </div>

        {/* Cards */}
        <div className="space-y-3">
          <BestValueCard onPurchase={handlePurchase} />
          <MostPopularCard pack={mostPopular} onPurchase={handlePurchase} />
          {standardPacks.map((pack) => (
            <PackRow key={pack.id} pack={pack} onPurchase={handlePurchase} />
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 flex flex-col items-center gap-5">
          <p className="text-[13px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Credits never expire and roll forward forever.
          </p>
          <button className="px-6 py-3 rounded-2xl text-[14px] font-semibold text-white border border-white/15 hover:bg-white/[0.05] transition-colors cursor-pointer">
            Full Pricing Details
          </button>
        </div>
      </div>
    </div>
  );
}

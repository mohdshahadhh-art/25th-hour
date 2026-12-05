import { useState, useEffect } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Concept', href: '#concept' },
  { label: 'Possibilities', href: '#possibilities' },
  { label: 'Placement', href: '#placement' },
  { label: 'Stories', href: '#stories' },
];

export default function Navbar({ isHour25, onToggleHour25, hour25Minute }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const formattedMinute = String(hour25Minute).padStart(2, '0');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#080C18]/88 backdrop-blur-xl border-b border-[#D4AF37]/20 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        {/* Brand Monogram */}
        <a href="#top" className="flex items-center gap-3 group shrink-0">
          <div
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-500 ${
              isHour25
                ? 'border-[#F0D78C] bg-[#D4AF37]/20 shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                : 'border-[#D4AF37]/40 bg-[#10172B] group-hover:border-[#D4AF37]'
            }`}
          >
            <span className="font-serif text-sm font-semibold tracking-wider text-[#F0D78C]">
              25
            </span>
          </div>
          <div className="leading-none">
            <span className="block font-serif text-base sm:text-lg tracking-[0.14em] uppercase text-[#F4EFE6]">
              The 25th Hour
            </span>
            <span className="hidden sm:block font-mono text-[10px] tracking-[0.22em] text-[#949DB2] mt-0.5">
              TEMPORAL ATELIER
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-[#949DB2] hover:text-[#F4EFE6] transition-colors tracking-wide"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Interactive Mode Pill */}
          <button
            type="button"
            onClick={onToggleHour25}
            aria-pressed={isHour25}
            className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border font-mono text-xs transition-all duration-300 cursor-pointer ${
              isHour25
                ? 'border-[#F0D78C]/70 bg-[#D4AF37]/15 text-[#F0D78C] shadow-[0_0_18px_rgba(212,175,55,0.22)]'
                : 'border-[#D4AF37]/25 bg-[#10172B]/80 text-[#949DB2] hover:border-[#D4AF37]/60 hover:text-[#F4EFE6]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isHour25 ? 'bg-[#F0D78C] animate-pulse' : 'bg-[#949DB2]'
              }`}
            />
            <span className="tabular-nums">
              {isHour25 ? `24:${formattedMinute} · HOUR 25` : '23:59 · STANDARD'}
            </span>
          </button>

          <a
            href="#claim"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8C96D] text-[#080C18] text-xs sm:text-sm font-semibold tracking-wide hover:brightness-110 transition-all shadow-[0_4px_20px_rgba(212,175,55,0.25)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Claim Hour</span>
          </a>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-full border border-[#D4AF37]/25 bg-[#10172B]/80 text-[#F4EFE6] hover:border-[#D4AF37]"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-[#080C18]/98 backdrop-blur-2xl border-b border-[#D4AF37]/25 px-6 pt-4 pb-6 space-y-4">
          <div className="flex flex-col space-y-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium text-[#F4EFE6] py-1.5 border-b border-white/5"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              onToggleHour25();
              setMenuOpen(false);
            }}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-full border font-mono text-xs ${
              isHour25
                ? 'border-[#F0D78C] bg-[#D4AF37]/20 text-[#F0D78C]'
                : 'border-[#D4AF37]/30 bg-[#10172B] text-[#F4EFE6]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isHour25 ? 'bg-[#F0D78C] animate-pulse' : 'bg-[#949DB2]'
              }`}
            />
            <span>
              {isHour25 ? `SANCTUARY ACTIVE (24:${formattedMinute})` : 'PREVIEW HOUR 25 MODE'}
            </span>
          </button>
        </div>
      )}
    </header>
  );
}

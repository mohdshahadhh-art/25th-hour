import { Sunrise, Sun, Sunset, Moon } from 'lucide-react';
import { PLACEMENTS } from '../data/content';

const PLACEMENT_ICONS = {
  dawn: Sunrise,
  midday: Sun,
  twilight: Sunset,
  velvet: Moon,
};

export default function DayPlacementBuilder({ selectedPlacementId, onSelectPlacement }) {
  const activePlacement =
    PLACEMENTS.find((p) => p.id === selectedPlacementId) || PLACEMENTS[3];

  // Build 25 visual segments (24 normal hours + 1 inserted 25th hour at slotHour)
  const timelineSegments = [];
  for (let h = 1; h <= 24; h++) {
    timelineSegments.push({ type: 'standard', label: String(h).padStart(2, '0') });
    if (h === activePlacement.slotHour) {
      timelineSegments.push({ type: 'extra', label: '25' });
    }
  }

  return (
    <section
      id="placement"
      className="relative py-20 sm:py-28 bg-[#0C1223] border-y border-[#D4AF37]/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
            03 · Placement
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-medium text-[#F4EFE6] leading-tight">
            Where should your <span className="italic text-[#F0D78C]">25th hour</span> live?
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#949DB2] leading-relaxed">
            Your extra sixty minutes don’t have to wait for midnight. Place the seam wherever your
            day needs breathing room most.
          </p>
        </div>

        {/* 4 Placement Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {PLACEMENTS.map((placement) => {
            const Icon = PLACEMENT_ICONS[placement.id];
            const isSelected = placement.id === activePlacement.id;
            return (
              <button
                key={placement.id}
                type="button"
                onClick={() => onSelectPlacement(placement.id)}
                className={`text-left rounded-2xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#131C36] border-[#F0D78C] shadow-[0_8px_30px_rgba(212,175,55,0.16)]'
                    : 'bg-[#080C18]/70 border-white/10 hover:border-[#D4AF37]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                        isSelected
                          ? 'bg-[#D4AF37]/20 border-[#F0D78C]/60 text-[#F0D78C]'
                          : 'bg-[#10172B] border-white/10 text-[#949DB2]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-[11px] text-[#F0D78C] tabular-nums">
                      {placement.timeLabel}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-medium text-[#F4EFE6]">
                    {placement.title}
                  </h3>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#D4AF37]/80 mt-1">
                    {placement.subtitle}
                  </p>
                  <p className="mt-3 text-xs sm:text-sm text-[#949DB2] leading-relaxed">
                    {placement.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-[#949DB2]">
                  {placement.mood}
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic 24 -> 25 Horizon Splitter */}
        <div className="rounded-3xl bg-[#080C18] border border-[#D4AF37]/25 p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#949DB2]">
                Your Expanded 25-Hour Day
              </span>
              <h4 className="font-serif text-xl sm:text-2xl text-[#F4EFE6] mt-0.5">
                {activePlacement.title} —{' '}
                <span className="text-[#F0D78C] font-mono text-base sm:text-lg">
                  {activePlacement.timeLabel}
                </span>
              </h4>
            </div>
            <div className="inline-flex items-center gap-4 text-xs font-mono text-[#949DB2]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1A2442] border border-white/15" />
                24 Standard Hours
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F0D78C]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#D4AF37]" />
                Hour 25 (+60m)
              </span>
            </div>
          </div>

          {/* 25-segment responsive bar */}
          <div
            className="grid grid-cols-13 sm:grid-cols-25 gap-1 sm:gap-1.5 items-end"
            style={{ gridTemplateColumns: 'repeat(25, minmax(0, 1fr))' }}
          >
            {timelineSegments.map((seg, index) => {
              const isExtra = seg.type === 'extra';
              return (
                <div key={`${seg.label}-${index}`} className="flex flex-col items-center gap-1.5">
                  <div
                    title={isExtra ? `${activePlacement.title} (+60 min)` : `Hour ${seg.label}`}
                    className={`w-full rounded-md transition-all duration-500 ${
                      isExtra
                        ? 'h-14 sm:h-16 bg-gradient-to-t from-[#D4AF37] to-[#F5DC8B] shadow-[0_0_22px_rgba(212,175,55,0.5)]'
                        : 'h-9 sm:h-10 bg-[#141D36] border border-white/5'
                    }`}
                  />
                  <span
                    className={`font-mono text-[9px] sm:text-[10px] tabular-nums hidden md:block ${
                      isExtra ? 'text-[#F0D78C] font-semibold' : 'text-[#949DB2]/60'
                    }`}
                  >
                    {isExtra ? '+1H' : seg.label}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-4 md:hidden text-center font-mono text-[11px] text-[#F0D78C]">
            Gold bar marks your +60m {activePlacement.title} slot inside the 25-hour cycle
          </p>
        </div>
      </div>
    </section>
  );
}

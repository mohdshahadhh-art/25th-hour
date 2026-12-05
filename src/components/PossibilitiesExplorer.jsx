import { useState } from 'react';
import { Briefcase, Moon, Heart, Compass, ArrowRight } from 'lucide-react';
import { PILLARS, TIMEFRAMES } from '../data/content';

const PILLAR_ICONS = {
  craft: Briefcase,
  rest: Moon,
  family: Heart,
  dreams: Compass,
};

export default function PossibilitiesExplorer({ onSelectIntention }) {
  const [activePillarId, setActivePillarId] = useState('craft');
  const [timeframeId, setTimeframeId] = useState('year');

  const activePillar = PILLARS.find((p) => p.id === activePillarId) || PILLARS[0];
  const activeTimeframe = TIMEFRAMES.find((t) => t.id === timeframeId) || TIMEFRAMES[1];
  const ActiveIcon = PILLAR_ICONS[activePillar.id];

  const totalHours = activeTimeframe.days;
  const fullDays = (totalHours / 24).toFixed(1);

  return (
    <section id="possibilities" className="relative py-20 sm:py-28 bg-[#080C18] overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
              02 · The Possibilities
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-medium text-[#F4EFE6] leading-tight">
              What will you build with{' '}
              <span className="italic text-[#F0D78C]">one extra hour a day?</span>
            </h2>
          </div>

          {/* Timeframe Selector */}
          <div className="inline-flex p-1 rounded-full bg-[#10172B] border border-[#D4AF37]/25 self-start lg:self-auto">
            {TIMEFRAMES.map((tf) => {
              const selected = tf.id === timeframeId;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframeId(tf.id)}
                  className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#D4AF37] text-[#080C18] font-semibold'
                      : 'text-[#949DB2] hover:text-[#F4EFE6]'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Explorer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Pillar Selector: Horizontal scroll on mobile, Vertical list on desktop */}
          <div className="lg:col-span-5 flex lg:flex-col gap-3 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {PILLARS.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.id];
              const isSelected = pillar.id === activePillarId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`shrink-0 lg:shrink text-left rounded-2xl p-4 sm:p-5 border transition-all duration-300 cursor-pointer flex items-start gap-4 min-w-[230px] lg:min-w-0 ${
                    isSelected
                      ? 'bg-[#10172B] border-[#F0D78C]/65 shadow-[0_10px_35px_rgba(212,175,55,0.12)]'
                      : 'bg-[#10172B]/40 border-white/5 hover:border-[#D4AF37]/30 hover:bg-[#10172B]/70'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-[#D4AF37]/20 border-[#F0D78C]/60 text-[#F0D78C]'
                        : 'bg-[#080C18] border-white/10 text-[#949DB2]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-serif text-xl font-medium text-[#F4EFE6]">
                      {pillar.name}
                    </div>
                    <div className="text-xs text-[#949DB2] mt-0.5">{pillar.tagline}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Pillar Showcase & Compounding Calculator */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-3xl bg-gradient-to-br from-[#121B33] via-[#10172B] to-[#0A0F1F] border border-[#D4AF37]/30 p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden">
              {/* Subtle Gold Corner Glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#D4AF37]/10 blur-[70px] pointer-events-none" />

              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F0D78C]">
                    <ActiveIcon className="w-3.5 h-3.5" />
                    <span>{activePillar.name}</span>
                  </span>
                  <span className="font-mono text-xs text-[#949DB2]">
                    {activeTimeframe.unitLabel} Horizon
                  </span>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#F4EFE6] leading-snug">
                  {activePillar.headline}
                </h3>

                <p className="mt-4 text-sm sm:text-base text-[#949DB2] leading-relaxed max-w-2xl">
                  {activePillar.description}
                </p>

                <blockquote className="mt-6 pl-4 border-l-2 border-[#D4AF37]/60 font-serif italic text-lg sm:text-xl text-[#F0D78C]">
                  {activePillar.accentQuote}
                </blockquote>
              </div>

              {/* Compounding Math Strip */}
              <div className="mt-8 pt-6 border-t border-[#D4AF37]/20">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="rounded-xl bg-[#080C18]/75 border border-white/5 p-4">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#949DB2]">
                      Reclaimed Hours
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold text-[#F0D78C] tabular-nums">
                      +{totalHours.toLocaleString()} hrs
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#080C18]/75 border border-white/5 p-4">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#949DB2]">
                      Full Days Gained
                    </div>
                    <div className="mt-1 font-mono text-2xl font-semibold text-[#F4EFE6] tabular-nums">
                      +{fullDays} days
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#080C18]/75 border border-white/5 p-4 sm:col-span-1">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#949DB2]">
                      Real Outcome
                    </div>
                    <div className="mt-1 text-xs sm:text-sm font-medium text-[#F4EFE6] leading-snug">
                      {activePillar.milestones[timeframeId]}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#949DB2]">
                    Suggested ritual:{' '}
                    <span className="text-[#F4EFE6]">{activePillar.ritualPrompt}</span>
                  </p>
                  <a
                    href="#claim"
                    onClick={() => onSelectIntention(activePillar.name)}
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-[#F0D78C] hover:text-white transition-colors shrink-0"
                  >
                    <span>Choose for my pass</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

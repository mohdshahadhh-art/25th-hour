import { ArrowDown, MoonStar, Sparkles, RotateCcw } from 'lucide-react';

const STARS = [
  { top: '12%', left: '8%', size: 'w-1 h-1', delay: '0s' },
  { top: '22%', left: '84%', size: 'w-1.5 h-1.5', delay: '1.1s' },
  { top: '38%', left: '46%', size: 'w-1 h-1', delay: '2.2s' },
  { top: '65%', left: '14%', size: 'w-1.5 h-1.5', delay: '0.7s' },
  { top: '76%', left: '88%', size: 'w-1 h-1', delay: '1.8s' },
  { top: '18%', left: '54%', size: 'w-1 h-1', delay: '2.9s' },
  { top: '84%', left: '34%', size: 'w-1 h-1', delay: '0.4s' },
];

const MINUTE_PRESETS = [0, 15, 30, 45, 60];

function polarToCartesian(cx, cy, r, angleDegFromTop) {
  const rad = ((angleDegFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function HeroChronometer({
  isHour25,
  onToggleHour25,
  hour25Minute,
  onChangeMinute,
}) {
  const formattedMinute = String(hour25Minute).padStart(2, '0');
  const displayClock = isHour25
    ? hour25Minute === 60
      ? '25:00'
      : `24:${formattedMinute}`
    : '23:59';

  // Outer 25-hour hand sweeps across the 25th crown sector (345.6deg -> 360deg) when active
  const outerHandAngle = isHour25 ? 345.6 + (hour25Minute / 60) * 14.4 : 344.2;
  // Inner 60-minute sanctuary ring sweeps 0deg -> 360deg as you scrub 0..60 min
  const innerSweepAngle = isHour25 ? (hour25Minute / 60) * 360 : 0;
  const innerHandTip = polarToCartesian(160, 160, 86, isHour25 ? innerSweepAngle : 352);
  const outerHandTip = polarToCartesian(160, 160, 118, outerHandAngle);

  return (
    <section
      id="top"
      className="relative min-h-screen pt-24 pb-16 sm:pt-32 sm:pb-24 flex items-center overflow-hidden"
    >
      {/* Atmospheric Background */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 pointer-events-none ${
          isHour25 ? 'opacity-100' : 'opacity-45'
        }`}
      >
        <div className="absolute inset-0 celestial-grid opacity-55" />
        <div
          className={`absolute top-1/3 right-[12%] w-[480px] h-[480px] rounded-full blur-[130px] transition-all duration-1000 ${
            isHour25 ? 'bg-[#D4AF37]/20 scale-110' : 'bg-[#26356A]/35 scale-100'
          }`}
        />
        <div className="absolute bottom-0 left-[-10%] w-[420px] h-[420px] rounded-full bg-[#131C38]/70 blur-[120px]" />

        {STARS.map((star, idx) => (
          <span
            key={idx}
            style={{ top: star.top, left: star.left, animationDelay: star.delay }}
            className={`absolute ${star.size} rounded-full bg-[#F0D78C] animate-twinkle transition-opacity duration-700 ${
              isHour25 ? 'opacity-90' : 'opacity-25'
            }`}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Interactive 25-Hour Chronometer (First on mobile for instant visual hook) */}
          <div className="lg:col-span-6 lg:order-2 flex flex-col items-center">
            <div className="relative w-[270px] h-[270px] sm:w-[360px] sm:h-[360px] lg:w-[420px] lg:h-[420px] flex items-center justify-center">
              {/* Outer Ambient Halo */}
              <div
                className={`absolute inset-4 rounded-full transition-all duration-1000 ${
                  isHour25
                    ? 'shadow-[0_0_90px_rgba(212,175,55,0.26)] bg-[#D4AF37]/[0.04]'
                    : 'shadow-[0_0_50px_rgba(30,45,95,0.3)] bg-[#10172B]/40'
                }`}
              />

              <svg
                viewBox="0 0 320 320"
                className="w-full h-full select-none"
                role="img"
                aria-label={`Interactive 25-hour chronometer currently displaying ${displayClock}`}
              >
                <defs>
                  <linearGradient id="goldArc" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F0D78C" />
                    <stop offset="100%" stopColor="#D4AF37" />
                  </linearGradient>
                  <radialGradient id="dialCore" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#141E3A" />
                    <stop offset="100%" stopColor="#080C18" />
                  </radialGradient>
                </defs>

                {/* Base Bezel */}
                <circle
                  cx="160"
                  cy="160"
                  r="146"
                  fill="url(#dialCore)"
                  stroke="#D4AF37"
                  strokeOpacity={isHour25 ? '0.45' : '0.2'}
                  strokeWidth="1"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="128"
                  fill="none"
                  stroke="#F4EFE6"
                  strokeOpacity="0.07"
                  strokeWidth="1"
                />

                {/* Highlighted 25th-Hour Crown Arc (Hours 24 -> 25) */}
                <path
                  d={describeArc(160, 160, 136, 345.6, 359.8)}
                  fill="none"
                  stroke="url(#goldArc)"
                  strokeWidth={isHour25 ? '7' : '4'}
                  strokeLinecap="round"
                  opacity={isHour25 ? '1' : '0.65'}
                />

                {/* 25 Hour Ticks & Key Numerals */}
                {Array.from({ length: 25 }).map((_, i) => {
                  const hourNum = i + 1;
                  const angle = (hourNum / 25) * 360;
                  const is25th = hourNum === 25;
                  const isMajor = hourNum % 5 === 0 || hourNum === 24;
                  const outerPt = polarToCartesian(160, 160, 142, angle);
                  const innerPt = polarToCartesian(
                    160,
                    160,
                    is25th ? 127 : isMajor ? 131 : 135,
                    angle
                  );
                  const labelPt = polarToCartesian(160, 160, 114, angle);

                  return (
                    <g key={hourNum}>
                      <line
                        x1={innerPt.x}
                        y1={innerPt.y}
                        x2={outerPt.x}
                        y2={outerPt.y}
                        stroke={is25th ? '#F0D78C' : isMajor ? '#D4AF37' : '#949DB2'}
                        strokeOpacity={is25th ? 1 : isMajor ? 0.65 : 0.3}
                        strokeWidth={is25th ? 2.4 : isMajor ? 1.5 : 1}
                      />
                      {(hourNum === 5 ||
                        hourNum === 10 ||
                        hourNum === 15 ||
                        hourNum === 20 ||
                        hourNum === 25) && (
                        <text
                          x={labelPt.x}
                          y={labelPt.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={is25th ? '#F0D78C' : '#949DB2'}
                          fontSize={is25th ? '12' : '9.5'}
                          fontWeight={is25th ? '600' : '400'}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {String(hourNum).padStart(2, '0')}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Inner 60-Minute Sanctuary Progress Ring */}
                <circle
                  cx="160"
                  cy="160"
                  r="94"
                  fill="none"
                  stroke="#D4AF37"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                  strokeDasharray="3 5"
                />
                {isHour25 && innerSweepAngle > 1 && (
                  <path
                    d={
                      innerSweepAngle >= 359.5
                        ? describeArc(160, 160, 94, 0, 359.5)
                        : describeArc(160, 160, 94, 0, innerSweepAngle)
                    }
                    fill="none"
                    stroke="url(#goldArc)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}

                {/* Precision Hands */}
                <line
                  x1="160"
                  y1="160"
                  x2={outerHandTip.x}
                  y2={outerHandTip.y}
                  stroke="#F4EFE6"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
                <line
                  x1="160"
                  y1="160"
                  x2={innerHandTip.x}
                  y2={innerHandTip.y}
                  stroke="#F0D78C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
                <circle cx="160" cy="160" r="4.5" fill="#F0D78C" />
                <circle cx="160" cy="160" r="2" fill="#080C18" />

                {/* Center Digital Chronometer Readout */}
                <text
                  x="160"
                  y="144"
                  textAnchor="middle"
                  fill={isHour25 ? '#F0D78C' : '#949DB2'}
                  fontSize="9"
                  letterSpacing="2.4"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {isHour25 ? 'SANCTUARY ACTIVE' : 'STANDARD CYCLE'}
                </text>
                <text
                  x="160"
                  y="186"
                  textAnchor="middle"
                  fill="#F4EFE6"
                  fontSize="28"
                  fontWeight="500"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {displayClock}
                </text>
              </svg>
            </div>

            {/* Interactive Minute Scrubber Underneath Dial */}
            <div className="mt-4 w-full max-w-sm bg-[#10172B]/80 backdrop-blur-md border border-[#D4AF37]/20 rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-mono uppercase tracking-[0.16em] text-[#949DB2]">
                  Scrub Hour 25
                </span>
                <span className="font-mono text-[#F0D78C] tabular-nums">
                  {isHour25 ? `+${hour25Minute} / 60 min` : 'Locked at 23:59'}
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="60"
                value={isHour25 ? hour25Minute : 0}
                onChange={(e) => onChangeMinute(Number(e.target.value))}
                aria-label="Scrub minutes through the 25th hour"
                className="w-full accent-[#D4AF37] cursor-pointer h-1.5 bg-[#080C18] rounded-lg"
              />

              <div className="flex items-center justify-between gap-1.5 mt-3">
                {MINUTE_PRESETS.map((preset) => {
                  const active = isHour25 && hour25Minute === preset;
                  const label = preset === 60 ? '25:00' : `24:${String(preset).padStart(2, '0')}`;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeMinute(preset)}
                      className={`flex-1 py-1.5 rounded-lg font-mono text-[11px] transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#D4AF37]/20 border-[#F0D78C] text-[#F0D78C]'
                          : 'bg-[#080C18]/70 border-white/5 text-[#949DB2] hover:text-[#F4EFE6] hover:border-[#D4AF37]/30'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial Storytelling Copy */}
          <div className="lg:col-span-6 lg:order-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D4AF37]/30 bg-[#10172B]/80 text-[#F0D78C] font-mono text-[11px] tracking-[0.2em] uppercase mb-6">
              <MoonStar className="w-3.5 h-3.5" />
              <span>
                {isHour25 ? '24:01 — The World Is Paused' : 'Beyond the 24-Hour Day'}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[66px] leading-[1.06] font-medium tracking-tight text-[#F4EFE6]">
              {isHour25 ? (
                <>
                  Midnight struck.
                  <br />
                  <span className="italic text-[#F0D78C]">Your extra hour</span> just began.
                </>
              ) : (
                <>
                  Everyone gets 24 hours.
                  <br />
                  You get <span className="italic text-[#F0D78C]">the 25th.</span>
                </>
              )}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#949DB2] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {isHour25
                ? 'Welcome inside Hour 25—sixty unhurried minutes carved seamlessly between today and tomorrow. No alarms, no noise, no compromises.'
                : 'Introducing The 25th Hour: a private sixty-minute sanctuary inserted beyond the traditional 24-hour day—to work deeply, rest completely, be with family, or revive a forgotten dream.'}
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <button
                type="button"
                onClick={onToggleHour25}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-sm tracking-wide transition-all cursor-pointer ${
                  isHour25
                    ? 'border border-[#F0D78C]/60 bg-[#10172B] text-[#F0D78C] hover:bg-[#D4AF37]/15'
                    : 'bg-gradient-to-r from-[#D4AF37] to-[#EDD07A] text-[#080C18] shadow-[0_8px_30px_rgba(212,175,55,0.3)] hover:brightness-110'
                }`}
              >
                {isHour25 ? (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    <span>Return to 24-Hour World</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Enter the 25th Hour</span>
                  </>
                )}
              </button>

              <a
                href="#concept"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/10 text-sm text-[#F4EFE6] hover:border-[#D4AF37]/50 hover:text-[#F0D78C] transition-colors"
              >
                <span>See how it works</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>

            {/* Proof Metrics Bar */}
            <div className="mt-10 pt-8 border-t border-[#D4AF37]/15 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="font-mono text-xl sm:text-2xl font-medium text-[#F0D78C] tabular-nums">
                  +60m
                </p>
                <p className="text-xs text-[#949DB2] mt-1">Gifted every day</p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-medium text-[#F4EFE6] tabular-nums">
                  365h
                </p>
                <p className="text-xs text-[#949DB2] mt-1">Reclaimed yearly</p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-medium text-[#F4EFE6] tabular-nums">
                  15.2d
                </p>
                <p className="text-xs text-[#949DB2] mt-1">Extra full days/yr</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

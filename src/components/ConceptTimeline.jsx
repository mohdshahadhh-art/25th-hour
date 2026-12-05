import { CONCEPT_STEPS } from '../data/content';

export default function ConceptTimeline() {
  return (
    <section
      id="concept"
      className="relative bg-[#F5EFE6] text-[#080C18] py-20 sm:py-28 border-y border-[#D4AF37]/30"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header + Visual Concept Diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14 sm:mb-16">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#8C6D1F]">
              01 · The Concept
            </span>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-semibold leading-[1.1] text-[#080C18]">
              Not time management.
              <br />
              <span className="italic font-normal text-[#6F5312]">
                A gentle fold in the clock itself.
              </span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#3A4154] max-w-2xl leading-relaxed">
              Every productivity app tries to squeeze more tasks into the same 24 hours. The 25th
              Hour does the opposite: it opens a seamless sixty-minute seam between today and
              tomorrow—belonging strictly to you.
            </p>
          </div>

          {/* Orbital Seam Illustration */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md bg-[#080C18] text-[#F4EFE6] rounded-3xl p-6 border border-[#D4AF37]/35 shadow-xl">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#949DB2] mb-4">
                <span>ORBITAL SEAM DIAGRAM</span>
                <span className="text-[#F0D78C]">+60 MIN INSERT</span>
              </div>

              <svg viewBox="0 0 360 120" className="w-full h-auto" aria-hidden="true">
                {/* Standard 24-hour line left */}
                <line
                  x1="16"
                  y1="62"
                  x2="132"
                  y2="62"
                  stroke="#949DB2"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
                <circle cx="16" cy="62" r="4" fill="#949DB2" />
                <text
                  x="16"
                  y="88"
                  fill="#949DB2"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  00:00
                </text>

                {/* Threshold Split Node */}
                <circle cx="132" cy="62" r="5" fill="#D4AF37" />
                <text
                  x="132"
                  y="88"
                  textAnchor="middle"
                  fill="#F0D78C"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  24:00
                </text>

                {/* Elevated 25th Hour Golden Pocket */}
                <path
                  d="M 132 62 C 152 22, 208 22, 228 62"
                  fill="rgba(212,175,55,0.12)"
                  stroke="#F0D78C"
                  strokeWidth="2.5"
                />
                <text
                  x="180"
                  y="24"
                  textAnchor="middle"
                  fill="#F0D78C"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  HOUR 25 (60M)
                </text>

                {/* Rejoin Node */}
                <circle cx="228" cy="62" r="5" fill="#D4AF37" />
                <text
                  x="228"
                  y="88"
                  textAnchor="middle"
                  fill="#F0D78C"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  25:00
                </text>

                {/* Tomorrow line right */}
                <line
                  x1="228"
                  y1="62"
                  x2="344"
                  y2="62"
                  stroke="#949DB2"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
                <circle cx="344" cy="62" r="4" fill="#949DB2" />
                <text
                  x="344"
                  y="88"
                  textAnchor="end"
                  fill="#949DB2"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  NEXT DAY
                </text>
              </svg>

              <p className="mt-3 text-xs text-[#949DB2] leading-relaxed">
                External clocks pause cleanly at <span className="text-[#F4EFE6]">24:00</span> and
                resume at <span className="text-[#F4EFE6]">00:00</span> the moment your 60 minutes
                conclude.
              </p>
            </div>
          </div>
        </div>

        {/* 3-Step Horizontal Progression (Desktop) / Rail (Mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {CONCEPT_STEPS.map((step) => (
            <article
              key={step.number}
              className="group relative bg-white/75 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-[#080C18]/10 hover:border-[#8C6D1F]/50 transition-all duration-300 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-xs tracking-[0.18em] text-[#8C6D1F]">
                  {step.marker}
                </span>
                <span className="font-serif text-3xl font-semibold text-[#080C18]/20 group-hover:text-[#8C6D1F]/45 transition-colors">
                  {step.number}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#080C18] leading-snug">
                {step.title}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#3A4154] leading-relaxed">
                {step.description}
              </p>

              <div className="mt-6 pt-4 border-t border-[#080C18]/10 font-mono text-xs text-[#6F5312]">
                {step.detail}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

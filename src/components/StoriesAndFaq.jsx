import { useState } from 'react';
import { ChevronDown, Quote } from 'lucide-react';
import { VIGNETTES, FAQS } from '../data/content';

export default function StoriesAndFaq() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <section id="stories" className="py-20 sm:py-28 bg-[#080C18]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Stories Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
            04 · Voices From Hour 25
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-medium text-[#F4EFE6] leading-tight">
            Ordinary days, <span className="italic text-[#F0D78C]">quietly transformed.</span>
          </h2>
        </div>

        {/* Vignette Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {VIGNETTES.map((item) => (
            <article
              key={item.name}
              className="rounded-3xl bg-[#10172B]/80 border border-[#D4AF37]/20 p-6 sm:p-8 flex flex-col justify-between hover:border-[#D4AF37]/45 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <Quote className="w-5 h-5 text-[#D4AF37]/70" />
                  <span className="px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/25 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F0D78C]">
                    {item.tag}
                  </span>
                </div>
                <p className="font-serif text-xl sm:text-[22px] leading-relaxed text-[#F4EFE6]">
                  {item.quote}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <div className="font-medium text-sm text-[#F4EFE6]">{item.name}</div>
                <div className="font-mono text-[11px] text-[#949DB2] mt-0.5">{item.role}</div>
              </div>
            </article>
          ))}
        </div>

        {/* Compact Editorial FAQ */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#949DB2]">
              Questions & Clarity
            </span>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-[#10172B] border-[#D4AF37]/45'
                      : 'bg-[#10172B]/40 border-white/10 hover:border-[#D4AF37]/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-serif text-xl sm:text-2xl text-[#F4EFE6]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#F0D78C] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-[#949DB2] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

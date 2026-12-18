import { ArrowDown, ExternalLink } from 'lucide-react';
import { SafeImage } from './SafeImage';

export function HeroSection() {
  return (
    <section
      id="home"
      className="bg-gradient-to-b from-[#EAF4FB] via-[#F5F7FC] to-white border-b border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#52437D] mb-4">
              LITTLE ANGELS – CHILD ADOPTION &amp; CARE · Ethical Family Guidance
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold text-slate-900 leading-[1.12] tracking-tight text-balance mb-6">
              Every Child Deserves a Loving Home
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              Adoption is a lifelong journey of care, responsibility, and belonging. At Little Angels,
              we guide prospective families through transparent, ethical adoption procedures,
              counselling, and official CARA registration pathways while safeguarding every child&apos;s
              dignity and welfare.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1E4E79] text-white text-sm sm:text-base font-medium hover:bg-[#163b5c] transition-colors whitespace-nowrap min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4E79]"
              >
                Explore More
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#register"
                className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#1E4E79] hover:text-[#163b5c] underline underline-offset-4 transition-colors whitespace-nowrap py-2"
              >
                Prospective Parent Enquiry
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-2xl overflow-hidden bg-[#FDF2EA] border border-slate-200/80 shadow-sm aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
              <SafeImage
                src="/src/assets/images/hero_family_welcome_1797573755816.jpg"
                alt="Happy adoptive parents walking hand-in-hand with their smiling child in a sunlit park"
                className="w-full h-full object-cover"
                fallbackLabel="Warm family moments supported by Little Angels"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column institutional overview strip */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/90 rounded-xl p-5 border border-slate-200/70">
            <p className="text-xs font-semibold text-[#1E4E79] mb-1.5">01. Child-First Protection</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Zero public exposure of children&apos;s identities, strictly following child welfare safeguards.
            </p>
          </div>
          <div className="bg-[#F2EFFA]/75 rounded-xl p-5 border border-[#E4DCF6]">
            <p className="text-xs font-semibold text-[#52437D] mb-1.5">02. CARA-Aligned Process</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clear step-by-step orientation to official registration and authorized agency review.
            </p>
          </div>
          <div className="bg-[#FDF2EA]/80 rounded-xl p-5 border border-[#FAE2D2]">
            <p className="text-xs font-semibold text-slate-800 mb-1.5">03. Family Counselling</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Compassionate pre-adoption and post-placement preparation for prospective parents.
            </p>
          </div>
          <div className="bg-white/90 rounded-xl p-5 border border-slate-200/70 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1E4E79] mb-1.5">04. Official Authority</p>
              <p className="text-sm text-slate-600 leading-relaxed mb-2">
                Central Adoption Resource Authority (CARA) governs all legal adoptions.
              </p>
            </div>
            <a
              href="https://cara.wcd.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4E79] hover:underline"
            >
              Visit CARA Portal
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

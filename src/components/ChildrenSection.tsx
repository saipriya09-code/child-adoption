import { Lock, HeartHandshake } from 'lucide-react';
import { SafeImage } from './SafeImage';

export function ChildrenSection() {
  return (
    <section id="children" className="py-20 lg:py-24 bg-[#FDF2EA]/65 border-b border-slate-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#52437D] mb-3">
              Children&apos;s Information · Privacy &amp; Protection Policy
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-5">
              Why Adoption Matters—and How We Protect Every Child&apos;s Identity
            </h2>
            <p className="text-base text-slate-700 leading-relaxed mb-4">
              Every child needs more than shelter—they need consistent affection, gentle guidance,
              education, and a family who stands beside them for life. Ethical adoption transforms
              institutional care into lasting warmth, security, and emotional belonging.
            </p>
            <p className="text-base text-slate-700 leading-relaxed mb-6">
              Because safeguarding children is our highest duty, Little Angels strictly follows child
              privacy protection standards. All photographs on our website are illustrative and
              privacy-conscious, representing the warmth of family life without exposing vulnerable
              children.
            </p>

            <div className="rounded-2xl bg-white border border-[#FAE2D2] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">
                    No Public Child Profiles or Identifiable Details
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We never publish real children&apos;s names, ages, medical backgrounds, home
                    locations, or identifiable photographs without lawful authorization.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                <HeartHandshake className="w-5 h-5 text-[#52437D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">
                    No Direct Selection or Contact
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Visitors cannot browse, select, or contact children directly through this
                    website. Child referrals occur solely after formal CARA registration and Home
                    Study approval through authorized adoption agencies.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/80">
              <div className="aspect-[4/3]">
                <SafeImage
                  src="/src/assets/images/children_safe_care_moments_1797573756544.jpg"
                  alt="Privacy-safe view from behind showing a young child's hand gently holding a caregiver's hand while finger-painting"
                  className="w-full h-full object-cover"
                  fallbackLabel="Privacy-safe nurturing care illustration"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-slate-900 mb-1">Nurturing Daily Care</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Illustrative image preserving child anonymity while showing guided creative play.
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/80">
              <div className="aspect-[4/3]">
                <SafeImage
                  src="/src/assets/images/parent_child_reading_1797573756007.jpg"
                  alt="Adoptive parents reading an illustrated storybook together with a happy child on a living room sofa"
                  className="w-full h-full object-cover"
                  fallbackLabel="Loving family reading together at home"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-slate-900 mb-1">A Permanent Home</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Shared reading, stability, and warmth once a child joins a permanent family.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

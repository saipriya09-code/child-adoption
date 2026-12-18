import { ShieldCheck, Heart, Eye, Users } from 'lucide-react';
import { SafeImage } from './SafeImage';

export function AboutSection() {
  return (
    <section id="about" className="py-20 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-2xl overflow-hidden bg-[#EAF4FB] border border-slate-200/80 aspect-[4/3] lg:aspect-auto lg:min-h-[420px]">
              <SafeImage
                src="/src/assets/images/about_care_environment_1797573756136.jpg"
                alt="A compassionate child welfare counselor preparing picture books and wooden toys in a sunlit family support center"
                className="w-full h-full object-cover"
                fallbackLabel="Little Angels Child Welfare & Family Counseling Center"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#52437D] mb-3">
              About Us · Child Welfare &amp; Family Care
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-5">
              Dedicated to Child Safety, Dignity, and Permanent Loving Families
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-4">
              LITTLE ANGELS – CHILD ADOPTION &amp; CARE is an informational and family-support
              initiative committed to helping prospective parents understand lawful, child-centered
              adoption. Every action we take places the emotional wellbeing, physical safety, and
              legal protection of children above all else.
            </p>
            <p className="text-base text-slate-600 leading-relaxed mb-8">
              We work to bridge the information gap for caring families by explaining official
              processes, offering early counselling enquiries, and directing applicants exclusively
              toward government-recognized Specialized Adoption Agencies (SAAs) and CARA.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-xl bg-[#EAF4FB]/70 border border-[#D6ebf9] p-6">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Heart className="w-5 h-5 text-[#1E4E79]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-semibold text-slate-900">Our Mission</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  To empower prospective adoptive families with clear guidance, compassionate
                  preparation, and trustworthy referrals to authorized child care institutions so
                  every child grows up in a secure, nurturing home.
                </p>
              </div>

              <div className="rounded-xl bg-[#F2EFFA]/80 border border-[#E4DCF6] p-6">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Eye className="w-5 h-5 text-[#52437D]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-semibold text-slate-900">Our Vision</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  A compassionate society where ethical, transparent adoption practices ensure no
                  child is left without loving care, protection, and the opportunity to thrive
                  within a permanent family.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-slate-800 font-semibold">Child Protection First:</strong>{' '}
                  Strict adherence to legal safeguards and privacy ethics at every step.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-5 h-5 text-[#52437D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-slate-800 font-semibold">Ongoing Family Support:</strong>{' '}
                  Orientation sessions on bonding, parenting readiness, and transition care.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { ChevronDown, ExternalLink, Scale, CheckCircle2, MessageCircle } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface AdoptionInfoSectionProps {
  onOpenChat?: () => void;
}

const ADOPTION_STEPS = [
  {
    number: '01',
    title: 'Initial Enquiry & Orientation',
    description:
      'Prospective parents learn about adoption responsibilities, eligibility norms, and timelines. You may submit an initial enquiry at Little Angels for family counselling before formal filing.',
  },
  {
    number: '02',
    title: 'Official Registration on CARA (CARINGS)',
    description:
      'Applicants register online on the Central Adoption Resource Authority (CARA) portal, select a nearby authorized Specialized Adoption Agency (SAA), and upload primary documents.',
  },
  {
    number: '03',
    title: 'Home Study Report (HSR)',
    description:
      'A qualified social worker from the authorized SAA conducts a home visit and family assessment to evaluate emotional readiness, home environment, and stability.',
  },
  {
    number: '04',
    title: 'Referral, Matching & Acceptance',
    description:
      'Once approved in the CARINGS queue, a legally free child profile is referred confidentially through the portal. Parents review medical and social history with agency guidance before accepting.',
  },
  {
    number: '05',
    title: 'Pre-Adoption Foster Care & Legal Order',
    description:
      'Following acceptance, the child is placed in pre-adoption foster care while the authorized agency completes the legal adoption order process, followed by periodic post-adoption follow-ups.',
  },
];

const ELIGIBILITY_ITEMS = [
  {
    group: 'General Readiness',
    detail:
      'Prospective adoptive parents must be physically, mentally, emotionally, and financially capable, and free from any life-threatening medical condition.',
  },
  {
    group: 'Married Couples',
    detail:
      'Couples generally require at least two years of stable marital relationship, with mutual consent from both spouses for the adoption.',
  },
  {
    group: 'Single Applicants',
    detail:
      'Unmarried, widowed, or divorced individuals may also apply under CARA norms (note: a single male is generally not eligible to adopt a female child under Indian adoption regulations).',
  },
  {
    group: 'Age Criteria',
    detail:
      'Minimum age and maximum composite age limits depend on the age bracket of the child being adopted, as published in the latest CARA Adoption Regulations.',
  },
];

const FAQS = [
  {
    question: 'Does registering on the Little Angels website mean my adoption is approved?',
    answer:
      'No. Submitting the registration form on Little Angels records an initial guidance enquiry so our care counselors can orient you. Official adoption registration, eligibility verification, and child matching take place strictly through CARA (cara.wcd.gov.in) and government-authorized agencies.',
  },
  {
    question: 'Can we choose a specific child from photographs on this website?',
    answer:
      'No. To protect children’s privacy, dignity, and safety, Little Angels never publishes personal details or identifiable photographs of children awaiting adoption, and visitors cannot browse or select children directly. Matching is conducted confidentially by CARA and authorized Specialized Adoption Agencies.',
  },
  {
    question: 'What is the role of an authorized Specialized Adoption Agency (SAA)?',
    answer:
      'Authorized SAAs are licensed child care institutions recognized by state governments and CARA. They care for children legally free for adoption, conduct Home Study Reports for prospective parents, facilitate child referrals, file adoption orders, and carry out post-adoption follow-up visits.',
  },
  {
    question: 'How long does the legal adoption process usually take?',
    answer:
      'Timelines vary depending on document verification, completion of the Home Study Report, preference categories, and regional waiting lists on the CARA CARINGS portal. An authorized agency or CARA helpline can share current waiting estimates.',
  },
  {
    question: 'Are there any hidden fees or private placement charges?',
    answer:
      'Ethical and lawful adoptions never involve private payments or middlemen. Only transparent, government-prescribed child care and administrative fees regulated by CARA apply when working with authorized agencies.',
  },
];

export function AdoptionInfoSection({ onOpenChat }: AdoptionInfoSectionProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <section id="adoption" className="py-20 lg:py-24 bg-[#EAF4FB]/55 border-y border-slate-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold tracking-wide text-[#1E4E79] mb-3">
            Adoption Information · Procedures, Eligibility &amp; FAQs
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-4">
            A Transparent, Legal Path to Building Your Family
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Every lawful adoption follows established child-welfare regulations overseen by the
            Central Adoption Resource Authority (CARA) and authorized agencies. Understanding each
            stage helps families prepare with confidence and peace of mind.
          </p>
        </div>

        {/* Process + Photo Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-16">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold text-slate-900 mb-6">
              General Child Adoption Process
            </h3>
            <ol className="divide-y divide-slate-200/80">
              {ADOPTION_STEPS.map((step) => (
                <li key={step.number} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <span className="font-display text-lg font-semibold text-[#1E4E79] tabular-nums shrink-0 w-7">
                    {step.number}.
                  </span>
                  <div>
                    <h4 className="text-base font-semibold text-slate-900 mb-1">{step.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/80 aspect-[4/3]">
              <SafeImage
                src="/src/assets/images/adoption_guidance_meeting_1797573756303.jpg"
                alt="A prospective adoptive couple speaking calmly with a social worker over adoption paperwork"
                className="w-full h-full object-cover"
                fallbackLabel="Prospective parent counselling and guidance session"
              />
            </div>

            <div className="bg-[#F2EFFA] rounded-2xl border border-[#E4DCF6] p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <Scale className="w-5 h-5 text-[#52437D]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Role of Authorized Adoption Agencies
                  </h3>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed mb-4">
                  Only government-recognized Specialized Adoption Agencies (SAAs) and District Child
                  Protection Units (DCPUs) operating under CARA are legally authorized to assess
                  families, place children, and process adoption orders. Always verify agency
                  credentials directly on the official CARA directory.
                </p>
              </div>
              <a
                href="https://cara.wcd.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E4E79] text-white text-sm font-medium hover:bg-[#163b5c] transition-colors w-full sm:w-auto min-h-[42px]"
              >
                Visit Official CARA Website
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Eligibility & FAQs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold text-slate-900 mb-2">
              General Eligibility Guidelines
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Exact age limits and criteria are governed by current CARA Adoption Regulations.
            </p>
            <div className="space-y-4">
              {ELIGIBILITY_ITEMS.map((item) => (
                <div
                  key={item.group}
                  className="rounded-xl bg-[#FDF2EA]/75 border border-[#FAE2D2] p-4"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-[#1E4E79] shrink-0" aria-hidden="true" />
                    <h4 className="text-sm font-semibold text-slate-900">{item.group}</h4>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed pl-6">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold text-slate-900 mb-2">
              Frequently Asked Questions
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Clear answers to common questions from prospective adoptive parents.
            </p>
            <div className="divide-y divide-slate-200/80">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left py-1.5 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4E79]"
                    >
                      <span className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#1E4E79] transition-colors">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1E4E79]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 pb-2 text-sm text-slate-600 leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            {onOpenChat && (
              <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                  Have another question about procedures or documents?
                </p>
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#EAF4FB] border border-[#D6ebf9] text-sm font-semibold text-[#1E4E79] hover:bg-[#D6ebf9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Ask Our Chatbot
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

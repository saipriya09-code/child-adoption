import { FileText, ExternalLink, Info } from 'lucide-react';

const REQUIRED_DOCUMENTS = [
  {
    code: '01',
    title: 'Proof of Identity',
    detail: 'Government-issued photo ID such as Passport, Aadhaar Card, Voter ID, or PAN Card.',
  },
  {
    code: '02',
    title: 'Proof of Residence',
    detail: 'Current utility bill, Aadhaar card, passport, or registered rental/property document.',
  },
  {
    code: '03',
    title: 'Birth Certificate / Age Proof',
    detail: 'Official birth certificate or secondary school certificate verifying applicant age.',
  },
  {
    code: '04',
    title: 'Marriage / Marital Status Proof',
    detail: 'Marriage certificate for married couples, or applicable legal certificate for single applicants.',
  },
  {
    code: '05',
    title: 'Income & Financial Stability',
    detail: 'Recent Income Tax Returns (ITR), salary slips, or bank statements showing financial readiness.',
  },
  {
    code: '06',
    title: 'Medical Fitness Certificate',
    detail: 'Certificate from a registered medical practitioner confirming absence of contagious or life-threatening illness.',
  },
  {
    code: '07',
    title: 'Police Clearance / Background Check',
    detail: 'Verification confirming applicants have no criminal record affecting child safety.',
  },
  {
    code: '08',
    title: 'Family Photos & Reference Letters',
    detail: 'Recent passport-size photographs and two character reference letters from non-relatives.',
  },
];

export function DocumentsSection() {
  return (
    <section id="documents" className="py-20 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#1E4E79] mb-3">
              Document Information · General Checklist
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-3">
              Documents Commonly Required for Adoption
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Preparing your paperwork in advance makes your formal CARA registration smoother.
              Below is a general overview of documents typically requested during Home Study and
              portal verification.
            </p>
          </div>

          <a
            href="https://cara.wcd.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1E4E79]/30 bg-[#EAF4FB] text-[#1E4E79] text-sm font-semibold hover:bg-[#D6ebf9] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            Check Official CARA Document List
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {REQUIRED_DOCUMENTS.map((docItem) => (
            <div
              key={docItem.code}
              className="rounded-xl border border-slate-200/90 bg-[#FCFDFE] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-sm font-semibold text-[#52437D] tabular-nums">
                    {docItem.code}
                  </span>
                  <FileText className="w-4 h-4 text-[#1E4E79]/75" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-1.5">{docItem.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{docItem.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl bg-[#F2EFFA]/85 border border-[#E4DCF6] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#52437D] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong className="font-semibold text-slate-900">Important Notice:</strong> Document
              requirements may vary depending on whether applicants are resident Indian citizens,
              NRIs, OCIs, or foreign nationals. Always confirm the latest official checklist with{' '}
              <a
                href="https://cara.wcd.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1E4E79] underline underline-offset-2"
              >
                CARA (cara.wcd.gov.in)
              </a>{' '}
              and your designated Specialized Adoption Agency before uploading records.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

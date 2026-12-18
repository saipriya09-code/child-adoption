import { X } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  if (!docType) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#EAF4FB] border-b border-[#D6ebf9] flex items-center justify-between">
          <h2 id="legal-modal-title" className="font-display text-xl font-semibold text-slate-900">
            {docType === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white/80 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700 leading-relaxed">
          {docType === 'privacy' ? (
            <>
              <p>
                <strong>LITTLE ANGELS – CHILD ADOPTION &amp; CARE</strong> respects the privacy of
                every prospective adoptive parent, visitor, and child.
              </p>
              <p>
                <strong>Prospective Parent Data Protection:</strong> Information submitted through
                our Online Registration Form or Contact Us form (such as your name, email address,
                mobile number, residential address, date of birth, and marital status) is stored
                securely in encrypted databases solely to respond to your counselling enquiry.
                Passwords are protected using cryptographic one-way hashing (`scrypt`) and are never
                stored or exposed in readable form.
              </p>
              <p>
                <strong>Strict Child Privacy Protection:</strong> Little Angels never publishes
                personal identities, medical records, case files, or identifiable photographs of
                children awaiting adoption. All photography on this platform is illustrative and
                privacy-conscious.
              </p>
              <p>
                <strong>No Third-Party Sale or Sharing:</strong> We do not sell, rent, or share
                your enquiry records with unauthorized third parties. Official adoption filings are
                entered directly by applicants on the CARA portal (cara.wcd.gov.in).
              </p>
            </>
          ) : (
            <>
              <p>
                By accessing <strong>LITTLE ANGELS – CHILD ADOPTION &amp; CARE</strong>, you agree
                to the following guidelines designed to ensure ethical, lawful child welfare
                practices:
              </p>
              <p>
                <strong>1. Initial Enquiry Only:</strong> Completing the online registration form on
                Little Angels records an initial guidance enquiry. It does not constitute legal
                adoption approval, priority waitlist placement, or child reservation.
              </p>
              <p>
                <strong>2. Official Authority:</strong> All lawful adoptions in India are governed by
                the Central Adoption Resource Authority (CARA) and authorized Specialized Adoption
                Agencies (SAAs). Always verify current eligibility rules, documents, and procedures
                at{' '}
                <a
                  href="https://cara.wcd.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1E4E79] font-semibold underline"
                >
                  cara.wcd.gov.in
                </a>
                .
              </p>
              <p>
                <strong>3. Prohibition on Direct Selection:</strong> Visitors may not request,
                select, or contact individual children through this platform or any private
                intermediary.
              </p>
              <p>
                <strong>4. Guidance Assistant Disclaimer:</strong> Our automated guidance assistant
                provides general, plain-language explanations for orientation only and does not
                provide formal legal advice.
              </p>
            </>
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#1E4E79] text-white text-sm font-medium hover:bg-[#163b5c] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

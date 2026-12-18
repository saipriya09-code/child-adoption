import { useState, type FormEvent } from 'react';
import { Mail, Phone, MapPin, Clock, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CONTACT_LIMITS, REGISTRATION_LIMITS, validateContactForm, type ContactFormValues } from '../lib/validation';

const INITIAL_CONTACT: ContactFormValues = {
  name: '',
  email: '',
  mobileNumber: '',
  message: '',
};

function generateClientId(prefix: string): string {
  const bytes = new Uint8Array(10);
  window.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export function ContactSection() {
  const [form, setForm] = useState<ContactFormValues>(INITIAL_CONTACT);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const enquiryId = generateClientId('enq');

    try {
      try {
        await setDoc(doc(db, 'contact_enquiries', enquiryId), {
          name: form.name.trim().slice(0, CONTACT_LIMITS.nameMax),
          email: form.email.trim().toLowerCase().slice(0, REGISTRATION_LIMITS.emailMax),
          mobileNumber: form.mobileNumber.trim().slice(0, REGISTRATION_LIMITS.mobileMax),
          message: form.message.trim().slice(0, CONTACT_LIMITS.messageMax),
          status: 'new',
          createdAt: serverTimestamp(),
        });
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.CREATE, `contact_enquiries/${enquiryId}`);
      }

      setSubmitted(true);
      setForm(INITIAL_CONTACT);
      setErrors({});
    } catch {
      setSubmitError('We could not send your message right now. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-24 bg-[#EAF4FB]/45">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#1E4E79] mb-3">
                Contact Us · Family Support Desk
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-4">
                Speak With Our Family Guidance Team
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Have questions about adoption orientation, counselling sessions, or official CARA
                procedures? Send us a message and a care coordinator will respond promptly.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Little Angels Family Care Center</p>
                  <p className="text-slate-600">
                    24 Shanti Niketan Road, Indiranagar, Bengaluru 560038
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Support Email</p>
                  <a
                    href="mailto:care@littleangels-adoption.org"
                    className="text-[#1E4E79] hover:underline"
                  >
                    care@littleangels-adoption.org
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Guidance Helpline</p>
                  <p className="text-slate-600 tabular-nums">+91 80 4120 7780</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#52437D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Counselling Hours</p>
                  <p className="text-slate-600">Monday – Saturday · 9:30 AM to 5:30 PM</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80">
                <a
                  href="https://cara.wcd.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4E79] hover:underline"
                >
                  Official CARA Website (cara.wcd.gov.in)
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center max-w-md mx-auto space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" aria-hidden="true" />
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  Message Received
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you for reaching out to Little Angels. A family guidance coordinator will
                  review your enquiry and follow up via email or phone.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-lg bg-[#1E4E79] text-white text-sm font-medium hover:bg-[#163b5c] transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="border-b border-slate-200/80 pb-4">
                  <h3 className="font-display text-2xl font-semibold text-slate-900">
                    Send an Enquiry Message
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    We respect your privacy and never share contact details with third parties.
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={CONTACT_LIMITS.nameMax}
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-700">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={REGISTRATION_LIMITS.emailMax}
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-700">{errors.email}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-mobile"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="contact-mobile"
                      type="tel"
                      required
                      maxLength={REGISTRATION_LIMITS.mobileMax}
                      value={form.mobileNumber}
                      onChange={(e) => handleChange('mobileNumber', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.mobileNumber && (
                      <p className="mt-1 text-xs text-rose-700">{errors.mobileNumber}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={CONTACT_LIMITS.messageMax}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder="Write your question or request for a counselling callback..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                  />
                  {errors.message && <p className="mt-1 text-xs text-rose-700">{errors.message}</p>}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#1E4E79] text-white text-sm font-semibold hover:bg-[#163b5c] disabled:opacity-60 transition-colors min-h-[44px] cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {submitting ? 'Sending...' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

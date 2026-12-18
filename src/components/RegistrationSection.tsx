import { useState, useEffect, type FormEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldAlert,
  Loader2,
  LogIn,
  LogOut,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import {
  REGISTRATION_LIMITS,
  validateRegistrationForm,
  type RegistrationFormValues,
} from '../lib/validation';

const INITIAL_FORM: RegistrationFormValues = {
  fullName: '',
  email: '',
  mobileNumber: '',
  address: '',
  dateOfBirth: '',
  maritalStatus: '',
  password: '',
  confirmPassword: '',
};

interface SubmittedReceipt {
  referenceCode: string;
  fullName: string;
  email: string;
}

interface SavedEnquiry {
  id: string;
  referenceCode: string;
  fullName: string;
  status: string;
  maritalStatus: string;
}

export function RegistrationSection() {
  const [form, setForm] = useState<RegistrationFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationFormValues, string>>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [myEnquiries, setMyEnquiries] = useState<SavedEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setMyEnquiries([]);
      return;
    }

    let cancelled = false;
    async function loadUserEnquiries(uid: string) {
      setLoadingEnquiries(true);
      try {
        const q = query(
          collection(db, 'registrations'),
          where('userId', '==', uid),
          limit(10),
        );
        const snapshot = await getDocs(q);
        if (!cancelled) {
          const sortedDocs = [...snapshot.docs].sort((a, b) => {
            const aTime = a.data().createdAt?.seconds ?? 0;
            const bTime = b.data().createdAt?.seconds ?? 0;
            return bTime - aTime;
          });
          setMyEnquiries(
            sortedDocs.slice(0, 5).map((d) => {
              const data = d.data();
              return {
                id: d.id,
                referenceCode: String(data.referenceCode || ''),
                fullName: String(data.fullName || ''),
                status: String(data.status || 'enquiry_received'),
                maritalStatus: String(data.maritalStatus || ''),
              };
            }),
          );
        }
      } catch (err) {
        if (!cancelled) {
          try {
            handleFirestoreError(err, OperationType.LIST, 'registrations');
          } catch {
            setMyEnquiries([]);
          }
        }
      } finally {
        if (!cancelled) {
          setLoadingEnquiries(false);
        }
      }
    }

    void loadUserEnquiries(user.uid);
    return () => {
      cancelled = true;
    };
  }, [authReady, user, receipt]);

  const handleFieldChange = (field: keyof RegistrationFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateRegistrationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const prepareResponse = await fetch('/api/registrations/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          mobileNumber: form.mobileNumber.trim(),
          address: form.address.trim(),
          dateOfBirth: form.dateOfBirth.trim(),
          maritalStatus: form.maritalStatus,
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });

      const preparedData = (await prepareResponse.json()) as {
        registrationId?: string;
        referenceCode?: string;
        passwordHash?: string;
        error?: string;
      };

      if (
        !prepareResponse.ok ||
        !preparedData.registrationId ||
        !preparedData.referenceCode ||
        !preparedData.passwordHash
      ) {
        setServerError(
          preparedData.error || 'Unable to validate your registration details. Please review and try again.',
        );
        return;
      }

      const { registrationId, referenceCode, passwordHash } = preparedData;

      try {
        const batch = writeBatch(db);
        const regRef = doc(db, 'registrations', registrationId);
        const credRef = doc(db, 'registrations', registrationId, 'credentials', 'auth');

        const registrationPayload: Record<string, unknown> = {
          fullName: form.fullName.trim().slice(0, REGISTRATION_LIMITS.fullNameMax),
          email: form.email.trim().toLowerCase().slice(0, REGISTRATION_LIMITS.emailMax),
          mobileNumber: form.mobileNumber.trim().slice(0, REGISTRATION_LIMITS.mobileMax),
          address: form.address.trim().slice(0, REGISTRATION_LIMITS.addressMax),
          dateOfBirth: form.dateOfBirth.trim(),
          maritalStatus: form.maritalStatus,
          referenceCode,
          status: 'enquiry_received',
          createdAt: serverTimestamp(),
        };

        if (user && user.emailVerified) {
          registrationPayload.userId = user.uid;
        }

        batch.set(regRef, registrationPayload);
        batch.set(credRef, {
          passwordHash,
          createdAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.WRITE, `registrations/${registrationId}`);
      }

      setReceipt({
        referenceCode,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
      });
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save registration right now.';
      setServerError(
        msg.startsWith('{')
          ? 'We could not save your enquiry due to a permission or network issue. Please try again.'
          : msg,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="register"
      className="py-20 lg:py-24 bg-[#F2EFFA]/75 border-y border-[#E4DCF6]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Guidance Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#52437D] mb-3">
                Online Registration · Prospective Parent Enquiry
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight text-balance mb-4">
                Begin Your Initial Family Enquiry
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Complete this prospective parent registration form to schedule an orientation
                session with a Little Angels family guidance counselor and receive checklists for
                formal CARA registration.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4DCF6] p-6 space-y-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#1E4E79] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">
                    Important Notice on Initial Registration
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Submitting this form records an <strong>initial enquiry</strong> with Little
                    Angels and is <strong>not</strong> an official adoption approval or legal child
                    allotment. All formal adoption applications must be registered on the official{' '}
                    <a
                      href="https://cara.wcd.gov.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1E4E79] font-semibold underline underline-offset-2"
                    >
                      CARA website
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>

            {/* Optional Parent Account Link */}
            <div className="rounded-2xl bg-white/90 border border-slate-200/80 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Link Enquiry to Your Google Account
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {user
                      ? `Signed in as ${user.email}`
                      : 'Optional: sign in to view your submitted enquiry references.'}
                  </p>
                </div>
                {user ? (
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAF4FB] border border-[#D6ebf9] text-xs font-semibold text-[#1E4E79] hover:bg-[#D6ebf9] transition-colors shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign In
                  </button>
                )}
              </div>

              {user && (
                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  {loadingEnquiries ? (
                    <p className="text-xs text-slate-500">Loading your enquiries...</p>
                  ) : myEnquiries.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No enquiries linked to this account yet. Submit the form to link one.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {myEnquiries.map((item) => (
                        <li
                          key={item.id}
                          className="text-xs flex items-center justify-between gap-2 text-slate-700 bg-[#FCFDFE] border border-slate-200/70 rounded-lg px-3 py-2"
                        >
                          <span className="font-semibold tabular-nums text-[#1E4E79]">
                            {item.referenceCode}
                          </span>
                          <span className="truncate">{item.fullName}</span>
                          <span className="text-slate-500 capitalize shrink-0">
                            {item.status.replace(/_/g, ' ')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            {receipt ? (
              <div className="py-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-slate-900">
                      Initial Registration Saved Successfully
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Thank you, <strong className="text-slate-800">{receipt.fullName}</strong>. Your
                      prospective parent enquiry has been securely recorded.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#EAF4FB]/70 border border-[#D6ebf9] p-5 space-y-2 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-600">Enquiry Reference Code</span>
                    <span className="font-semibold text-[#1E4E79] tabular-nums">
                      {receipt.referenceCode}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-600">Registered Email</span>
                    <span className="font-medium text-slate-800">{receipt.email}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FDF2EA] border border-[#FAE2D2] p-5 text-sm text-slate-700 leading-relaxed">
                  <p className="font-semibold text-slate-900 mb-1">
                    Please Note: Initial Enquiry Only
                  </p>
                  <p>
                    This registration is an initial enquiry for family counselling and orientation—it
                    is <strong>not</strong> an official adoption approval. To begin your formal
                    adoption application, please register on the official CARA portal.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="https://cara.wcd.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4E79] text-white text-sm font-medium hover:bg-[#163b5c] transition-colors"
                  >
                    Proceed to Official CARA Portal
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="border-b border-slate-200/80 pb-4">
                  <h3 className="font-display text-2xl font-semibold text-slate-900">
                    Prospective Parent Registration Form
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    All fields are required. Your personal details are kept strictly confidential.
                  </p>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                  >
                    {serverError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="reg-full-name"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="reg-full-name"
                      type="text"
                      required
                      maxLength={REGISTRATION_LIMITS.fullNameMax}
                      value={form.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      placeholder="e.g., Ananya Sharma"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-rose-700">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      maxLength={REGISTRATION_LIMITS.emailMax}
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-700">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-mobile"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      required
                      maxLength={REGISTRATION_LIMITS.mobileMax}
                      value={form.mobileNumber}
                      onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.mobileNumber && (
                      <p className="mt-1 text-xs text-rose-700">{errors.mobileNumber}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-dob"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Date of Birth
                    </label>
                    <input
                      id="reg-dob"
                      type="date"
                      required
                      value={form.dateOfBirth}
                      onChange={(e) => handleFieldChange('dateOfBirth', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                    />
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-xs text-rose-700">{errors.dateOfBirth}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-address"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Residential Address
                  </label>
                  <textarea
                    id="reg-address"
                    rows={2}
                    required
                    maxLength={REGISTRATION_LIMITS.addressMax}
                    value={form.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="House/Flat No., Street, City, State, PIN Code"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-rose-700">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-marital-status"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Marital Status
                  </label>
                  <select
                    id="reg-marital-status"
                    required
                    value={form.maritalStatus}
                    onChange={(e) => handleFieldChange('maritalStatus', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                  >
                    <option value="">Select marital status</option>
                    {REGISTRATION_LIMITS.maritalStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  {errors.maritalStatus && (
                    <p className="mt-1 text-xs text-rose-700">{errors.maritalStatus}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={REGISTRATION_LIMITS.passwordMin}
                        maxLength={REGISTRATION_LIMITS.passwordMax}
                        value={form.password}
                        onChange={(e) => handleFieldChange('password', e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full rounded-lg border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-rose-700">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={REGISTRATION_LIMITS.passwordMin}
                        maxLength={REGISTRATION_LIMITS.passwordMax}
                        value={form.confirmPassword}
                        onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full rounded-lg border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E4E79] focus:outline-none focus:ring-2 focus:ring-[#1E4E79]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs text-rose-700">{errors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                    By registering, you acknowledge this is an initial guidance enquiry and not
                    official CARA adoption approval.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#1E4E79] text-white text-sm font-semibold hover:bg-[#163b5c] disabled:opacity-60 transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {submitting ? 'Submitting...' : 'Register'}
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

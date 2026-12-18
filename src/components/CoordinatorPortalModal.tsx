import { useEffect, useState } from 'react';
import { X, LogIn, LogOut, ShieldCheck, Loader2 } from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';

interface RegistrationRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  maritalStatus: string;
  status: 'enquiry_received' | 'counselling_scheduled' | 'referred_to_saa';
}

interface ContactRecord {
  id: string;
  name: string;
  email: string;
  mobileNumber: string;
  message: string;
  status: 'new' | 'responded';
}

interface CoordinatorPortalModalProps {
  open: boolean;
  onClose: () => void;
}

export function CoordinatorPortalModal({ open, onClose }: CoordinatorPortalModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'registrations' | 'contacts'>('registrations');
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (current) => {
      setUser(current);
    });
    return unsubscribe;
  }, []);

  const isCoordinator =
    Boolean(user) && Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!open || !isCoordinator) return;

    let cancelled = false;
    async function loadCoordinatorData() {
      setLoading(true);
      setErrorMsg('');
      try {
        const regQ = query(
          collection(db, 'registrations'),
          orderBy('createdAt', 'desc'),
          limit(25),
        );
        const contactQ = query(
          collection(db, 'contact_enquiries'),
          orderBy('createdAt', 'desc'),
          limit(25),
        );

        const [regSnap, contactSnap] = await Promise.all([getDocs(regQ), getDocs(contactQ)]);
        if (!cancelled) {
          setRegistrations(
            regSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                referenceCode: String(data.referenceCode || ''),
                fullName: String(data.fullName || ''),
                email: String(data.email || ''),
                mobileNumber: String(data.mobileNumber || ''),
                maritalStatus: String(data.maritalStatus || ''),
                status: (data.status || 'enquiry_received') as RegistrationRecord['status'],
              };
            }),
          );
          setContacts(
            contactSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name || ''),
                email: String(data.email || ''),
                mobileNumber: String(data.mobileNumber || ''),
                message: String(data.message || ''),
                status: (data.status || 'new') as ContactRecord['status'],
              };
            }),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg('Unable to load enquiries. Verify coordinator permissions.');
          try {
            handleFirestoreError(err, OperationType.LIST, 'registrations');
          } catch {
            // surfaced via errorMsg
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCoordinatorData();
    return () => {
      cancelled = true;
    };
  }, [open, isCoordinator]);

  const handleUpdateRegStatus = async (
    id: string,
    nextStatus: RegistrationRecord['status'],
  ) => {
    try {
      await updateDoc(doc(db, 'registrations', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `registrations/${id}`);
    }
  };

  const handleUpdateContactStatus = async (
    id: string,
    nextStatus: ContactRecord['status'],
  ) => {
    try {
      await updateDoc(doc(db, 'contact_enquiries', id), {
        status: nextStatus,
      });
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contact_enquiries/${id}`);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coordinator-portal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#EAF4FB] border-b border-[#D6ebf9] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1E4E79]" aria-hidden="true" />
            <h2
              id="coordinator-portal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Coordinator Review Portal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white/80 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!user ? (
            <div className="py-10 text-center max-w-md mx-auto space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Authorized Little Angels coordinators can sign in with their verified Google
                account to review prospective parent enquiries and contact messages.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E4E79] text-white text-sm font-medium hover:bg-[#163b5c] transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign In with Google
              </button>
            </div>
          ) : !isCoordinator ? (
            <div className="py-8 text-center max-w-md mx-auto space-y-4">
              <p className="text-sm text-slate-700">
                Signed in as <strong>{user.email}</strong>. Coordinator review access is restricted
                to authorized staff accounts ({ADMIN_EMAIL}).
              </p>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('registrations')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      activeTab === 'registrations'
                        ? 'bg-white text-[#1E4E79] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Parent Registrations ({registrations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contacts')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      activeTab === 'contacts'
                        ? 'bg-white text-[#1E4E79] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Contact Messages ({contacts.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out ({user.email})
                </button>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                  {errorMsg}
                </div>
              )}

              {loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Loading records...
                </div>
              ) : activeTab === 'registrations' ? (
                registrations.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No prospective parent registrations submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FCFDFE]"
                      >
                        <div className="space-y-1 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#1E4E79] tabular-nums">
                              {reg.referenceCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-900">{reg.fullName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-600">{reg.maritalStatus}</span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {reg.email} · {reg.mobileNumber}
                          </p>
                        </div>

                        <select
                          aria-label={`Status for ${reg.fullName}`}
                          value={reg.status}
                          onChange={(e) =>
                            void handleUpdateRegStatus(
                              reg.id,
                              e.target.value as RegistrationRecord['status'],
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                        >
                          <option value="enquiry_received">Enquiry Received</option>
                          <option value="counselling_scheduled">Counselling Scheduled</option>
                          <option value="referred_to_saa">Referred to SAA</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )
              ) : contacts.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No contact messages submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {contacts.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-2 bg-[#FCFDFE]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="text-xs text-slate-600 ml-2">
                            {item.email} · {item.mobileNumber}
                          </span>
                        </div>
                        <select
                          aria-label={`Status for message from ${item.name}`}
                          value={item.status}
                          onChange={(e) =>
                            void handleUpdateContactStatus(
                              item.id,
                              e.target.value as ContactRecord['status'],
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                        >
                          <option value="new">New</option>
                          <option value="responded">Responded</option>
                        </select>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{item.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

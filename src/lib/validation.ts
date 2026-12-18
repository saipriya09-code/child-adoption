// Validation rules synchronized directly with firebase-blueprint.json

export const REGISTRATION_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  emailMin: 5,
  emailMax: 160,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  mobileMin: 7,
  mobileMax: 24,
  mobilePattern: /^[0-9+\-\s()]{7,24}$/,
  addressMin: 8,
  addressMax: 350,
  dobPattern: /^\d{4}-\d{2}-\d{2}$/,
  maritalStatuses: ['Married', 'Single', 'Widowed', 'Divorced'] as const,
  passwordMin: 8,
  passwordMax: 128,
} as const;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  messageMin: 10,
  messageMax: 2000,
} as const;

export type MaritalStatus = (typeof REGISTRATION_LIMITS.maritalStatuses)[number];

export interface RegistrationFormValues {
  fullName: string;
  email: string;
  mobileNumber: string;
  address: string;
  dateOfBirth: string;
  maritalStatus: MaritalStatus | '';
  password: string;
  confirmPassword: string;
}

export interface ContactFormValues {
  name: string;
  email: string;
  mobileNumber: string;
  message: string;
}

export function calculateAgeFromIso(dobIso: string): number {
  if (!REGISTRATION_LIMITS.dobPattern.test(dobIso)) return -1;
  const [y, m, d] = dobIso.split('-').map(Number);
  const birth = new Date(Date.UTC(y, m - 1, d));
  if (
    Number.isNaN(birth.getTime()) ||
    birth.getUTCFullYear() !== y ||
    birth.getUTCMonth() !== m - 1 ||
    birth.getUTCDate() !== d
  ) {
    return -1;
  }
  const now = new Date();
  let age = now.getUTCFullYear() - y;
  const mDiff = now.getUTCMonth() + 1 - m;
  if (mDiff < 0 || (mDiff === 0 && now.getUTCDate() < d)) {
    age -= 1;
  }
  return age;
}

export function validateRegistrationForm(values: RegistrationFormValues): Partial<Record<keyof RegistrationFormValues, string>> {
  const errors: Partial<Record<keyof RegistrationFormValues, string>> = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const mobile = values.mobileNumber.trim();
  const address = values.address.trim();

  if (fullName.length < REGISTRATION_LIMITS.fullNameMin || fullName.length > REGISTRATION_LIMITS.fullNameMax) {
    errors.fullName = 'Please enter your full name (2–120 characters).';
  }

  if (
    email.length < REGISTRATION_LIMITS.emailMin ||
    email.length > REGISTRATION_LIMITS.emailMax ||
    !REGISTRATION_LIMITS.emailPattern.test(email)
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  if (
    mobile.length < REGISTRATION_LIMITS.mobileMin ||
    mobile.length > REGISTRATION_LIMITS.mobileMax ||
    !REGISTRATION_LIMITS.mobilePattern.test(mobile)
  ) {
    errors.mobileNumber = 'Please enter a valid mobile number (7–24 digits).';
  }

  if (address.length < REGISTRATION_LIMITS.addressMin || address.length > REGISTRATION_LIMITS.addressMax) {
    errors.address = 'Please enter your complete residential address (at least 8 characters).';
  }

  if (!values.dateOfBirth || !REGISTRATION_LIMITS.dobPattern.test(values.dateOfBirth)) {
    errors.dateOfBirth = 'Please select your date of birth.';
  } else {
    const age = calculateAgeFromIso(values.dateOfBirth);
    if (age < 21 || age > 90) {
      errors.dateOfBirth = 'Prospective applicants must be at least 21 years old.';
    }
  }

  if (!values.maritalStatus || !REGISTRATION_LIMITS.maritalStatuses.includes(values.maritalStatus as MaritalStatus)) {
    errors.maritalStatus = 'Please select your marital status.';
  }

  if (values.password.length < REGISTRATION_LIMITS.passwordMin || values.password.length > REGISTRATION_LIMITS.passwordMax) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (values.confirmPassword !== values.password || values.confirmPassword.length === 0) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateContactForm(values: ContactFormValues): Partial<Record<keyof ContactFormValues, string>> {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const mobile = values.mobileNumber.trim();
  const message = values.message.trim();

  if (name.length < CONTACT_LIMITS.nameMin || name.length > CONTACT_LIMITS.nameMax) {
    errors.name = 'Please enter your name (2–120 characters).';
  }

  if (
    email.length < REGISTRATION_LIMITS.emailMin ||
    email.length > REGISTRATION_LIMITS.emailMax ||
    !REGISTRATION_LIMITS.emailPattern.test(email)
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  if (
    mobile.length < REGISTRATION_LIMITS.mobileMin ||
    mobile.length > REGISTRATION_LIMITS.mobileMax ||
    !REGISTRATION_LIMITS.mobilePattern.test(mobile)
  ) {
    errors.mobileNumber = 'Please enter a valid mobile number (7–24 digits).';
  }

  if (message.length < CONTACT_LIMITS.messageMin || message.length > CONTACT_LIMITS.messageMax) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return errors;
}

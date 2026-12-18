/**
 * Security Rules Specification Verification Suite for Little Angels
 * Documents expected ALLOW / PERMISSION_DENIED outcomes for the Dirty Dozen payloads.
 */
export interface RuleTestCase {
  id: string;
  description: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TEST_CASES: RuleTestCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated get on prospective parent registration PII',
    path: '/registrations/reg_001',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    description: 'Unauthenticated list on registrations collection',
    path: '/registrations',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    description: 'Cross-user get on another applicant registration',
    path: '/registrations/reg_001',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Shadow field injection (isApproved: true) on registration create',
    path: '/registrations/reg_002',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    description: 'Status shortcutting (status: referred_to_saa) on registration create',
    path: '/registrations/reg_003',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Reading passwordHash credential subcollection even as admin',
    path: '/registrations/reg_001/credentials/auth',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Orphaned credential write without atomic parent registration',
    path: '/registrations/nonexistent/credentials/auth',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    description: 'Backdated timestamp forgery on contact enquiry create',
    path: '/contact_enquiries/enq_001',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    description: 'Oversized message (> 2000 chars) on contact enquiry create',
    path: '/contact_enquiries/enq_002',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    description: 'Unverified email admin spoof attempting list on contact enquiries',
    path: '/contact_enquiries',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    description: 'Self-assigned admin privilege escalation in /admins',
    path: '/admins/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Tampering with immutable referenceCode or createdAt on update',
    path: '/registrations/reg_001',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
];

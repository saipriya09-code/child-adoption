# Little Angels Security Specification

## 1. Data Invariants
1. Prospective parent registrations (`registrations/{registrationId}`) contain personal information (full name, email, mobile number, residential address, date of birth) and must never be readable or listable by unauthenticated visitors or other applicants.
2. Password hashes (`registrations/{registrationId}/credentials/{credentialId}`) must never be stored in plaintext and must never be readable, updatable, or deletable from client SDKs; they may only be created atomically alongside a valid parent `ProspectiveRegistration` document (`existsAfter`).
3. New registrations must initialize with `status == 'enquiry_received'` and `createdAt == request.time`, preventing applicants from fabricating pre-approved statuses or timestamps.
4. Contact enquiries (`contact_enquiries/{enquiryId}`) must initialize with `status == 'new'` and `createdAt == request.time`, and may only be read or updated by verified coordinators (`isAdmin()`).
5. Admin access requires both `request.auth != null` and `request.auth.token.email_verified == true`.
6. Document IDs must satisfy `^[a-zA-Z0-9_-]+$` and length `<= 128`, and every string field enforces explicit bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated PII Read**: Unauthenticated `get` on `/registrations/reg_001`.
2. **Unauthenticated PII List**: Unauthenticated `list` on `/registrations`.
3. **Cross-User PII Read**: Signed-in user `uid_b` attempting `get` on `/registrations/reg_001` owned by `uid_a`.
4. **Shadow Field Injection on Registration**: Creating `/registrations/reg_002` with extra field `isApproved: true`.
5. **Status Shortcutting on Create**: Creating `/registrations/reg_003` with `status: "referred_to_saa"`.
6. **Password Hash Exposure Attempt**: Any user (even admin) attempting `get` or `list` on `/registrations/reg_001/credentials/auth`.
7. **Orphaned Credential Write**: Creating `/registrations/nonexistent/credentials/auth` without an atomic parent registration document.
8. **Timestamp Forgery**: Creating `/contact_enquiries/enq_001` with a backdated `createdAt` instead of `request.time`.
9. **Resource Exhaustion (ID Poisoning)**: Creating `/contact_enquiries/<200-char-invalid-id>` or `message` > 2000 characters.
10. **Unverified Email Admin Spoof**: Signed-in user with `email: "saipriyaboopalan@gmail.com"` and `email_verified: false` attempting `list` on `/contact_enquiries`.
11. **Self-Assigned Admin Escalation**: Signed-in non-admin user attempting `create` on `/admins/{uid}`.
12. **Immutable Field Tampering**: Owner attempting `update` on `/registrations/reg_001` to alter `createdAt` or `referenceCode`.

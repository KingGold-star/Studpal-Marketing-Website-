# StudPal Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants

1. **Default Deny:** Every path not explicitly matched is denied for all reads and writes.
2. **Verified Admin Identity:** Administrative privileges require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email (`botopcollection26@gmail.com`) or an active document at `/admins/$(request.auth.uid)` with `status == 'active'`.
3. **No Self-Escalation:** Ordinary authenticated users cannot create or elevate their own `/admins/{uid}` role. Only a Super Admin can create, suspend, change roles on, or delete admin records.
4. **Role Separation (RBAC):**
   - `super_admin`: Full access across all administrative collections (`admins`, `siteSettings`, `pages`, `blogs`, `categories`, `contactEnquiries`, `media`, `activityLogs`, `analyticsSnapshots`).
   - `content_manager`: Can manage `blogs`, `categories`, `pages` (SEO/JSON-LD), and `media`, and append `activityLogs`; cannot read/manage `contactEnquiries`, `siteSettings`, or other `admins`.
   - `support_manager`: Can read and update status/assignment on `contactEnquiries`, and append `activityLogs`; cannot mutate `blogs`, `categories`, `pages`, `media`, `siteSettings`, or `admins`.
5. **Public Content Isolation:**
   - Public visitors may read ONLY `blogs` where `status == 'Published'`, `categories`, `/siteSettings/global`, and single `/pages/{pageId}` documents.
   - Public visitors can NEVER read Draft/Archived `blogs`, `admins`, `contactEnquiries`, `media`, `activityLogs`, or `analyticsSnapshots`.
6. **Private Enquiry Protection:** Public visitors may ONLY `create` a `contactEnquiries` document with `status == 'New'`, `assignedTo == ''`, `createdAt == request.time`, `updatedAt == request.time`, strict field keys, valid email format, valid subject allowlist, and bounded sizes.
7. **Append-Only Audit Trail:** `activityLogs` can only be created by active verified admins where `adminUid == request.auth.uid`, `adminEmail == request.auth.token.email`, and `timestamp == request.time`. No client `update` or `delete` is permitted.
8. **Temporal & Structural Integrity:** All `createdAt` / `updatedAt` / `timestamp` fields are enforced against `request.time`, immutable fields (`createdAt`, `createdBy`, `uid`) cannot change on update, every string has `.size()` bounds, arrays are strictly bounded (`tags.size() <= 10`), and document IDs are validated with `isValidId()`.

---

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Class | Target Path & Operation | Malicious Payload / Context | Expected Outcome |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Self-Assigned Super Admin** | `CREATE /admins/{attackerUid}` (non-admin user) | `{ uid: attackerUid, email: "attacker@evil.com", role: "super_admin", status: "active", ... }` | `PERMISSION_DENIED` |
| 2 | **Email-Spoofing / Unverified Token** | `READ /admins/{uid}` with `email: "botopcollection26@gmail.com"`, `email_verified: false` | Unverified email claim attempting bootstrap bypass | `PERMISSION_DENIED` |
| 3 | **Shadow Field Injection** | `CREATE /contactEnquiries/enq-1` (public) | Valid enquiry fields + `"isAdmin": true` ghost key | `PERMISSION_DENIED` |
| 4 | **PII Exfiltration (Enquiries)** | `GET` or `LIST /contactEnquiries` (public or `content_manager`) | Querying private visitor emails and messages | `PERMISSION_DENIED` |
| 5 | **Draft Blog Exposure** | `GET` or `LIST /blogs/{draftId}` (public) | Document with `status: "Draft"` or `status: "Archived"` | `PERMISSION_DENIED` |
| 6 | **RBAC Cross-Boundary Write** | `CREATE /blogs/post-1` as `support_manager` | Valid blog document submitted by a Support Manager | `PERMISSION_DENIED` |
| 7 | **Client Timestamp Forgery** | `CREATE /contactEnquiries/enq-2` (public) | Valid enquiry with backdated `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` | `PERMISSION_DENIED` |
| 8 | **Immutable Field Tampering** | `UPDATE /blogs/post-1` as `content_manager` | Mutating `createdAt` or `createdBy` on an existing article | `PERMISSION_DENIED` |
| 9 | **Resource / ID Poisoning** | `CREATE /contactEnquiries/<200-char-invalid-id!@#>` | Oversized or non-alphanumeric document ID or >5,000-char message | `PERMISSION_DENIED` |
| 10 | **Unbounded Array / Type Poisoning** | `CREATE /blogs/post-2` as `content_manager` | `tags: [123, ...]` or `tags` with 15 items (`> 10` limit) | `PERMISSION_DENIED` |
| 11 | **Audit Log Tampering** | `UPDATE` or `DELETE /activityLogs/log-1` as `super_admin` | Attempting to erase or rewrite an audit log entry | `PERMISSION_DENIED` |
| 12 | **Admin PII Scraping** | `LIST /admins` as `content_manager` or `support_manager` | Listing all admin records/emails without `super_admin` role | `PERMISSION_DENIED` |

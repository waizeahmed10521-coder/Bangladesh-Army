# Security Specification — Bangladesh Army Portal

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` stores email, phone, and district. Only the document owner (`request.auth.uid == userId`) or a verified admin may `get` or update it. Blanket listing of `/users` is forbidden for non-admins.
2. **Self-Assigned Role Prevention**: Users creating `/users/{userId}` must set `role == 'applicant'` and cannot modify `role`, `uid`, `email`, or `createdAt` on update.
3. **Application Ownership & Workflow**: Only verified authenticated users may create `/applications/{applicationId}` with `userId == request.auth.uid`, `status == 'submitted'`, and `adminNote == ''`. Owners can only edit contact/statement fields while `status == 'submitted'` or withdraw (`status == 'withdrawn'`). Terminal statuses (`withdrawn`, `approved`, `declined`) cannot be modified by applicants.
4. **Admin Authority**: Admin privileges require either a trusted `/admins/{uid}` document or the verified runtime admin email (`request.auth.token.email == 'waizeahmed832013@gmail.com' && request.auth.token.email_verified == true`).
5. **Query Enforcement**: Every `allow list` on private collections (`/applications`, `/bookmarks`) checks `resource.data.userId == request.auth.uid || isAdmin()`.
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update must equal `request.time`.
7. **ID Poisoning & Shadow Field Defense**: All document IDs are checked via `isValidId()`, all strings enforce `.size()` bounds, and creates enforce `hasAll()` + `hasOnly()`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: Sign in with matching admin email but `email_verified: false` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role**: `POST /users/{uid}` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
3. **Cross-User PII Read**: Authenticated User B reads `/users/{userA}` -> `PERMISSION_DENIED`.
4. **Unscoped Application List**: User B lists `/applications` without `where('userId', '==', userB)` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Application**: User A creates application with `userId: "userB"` -> `PERMISSION_DENIED`.
6. **Status Shortcutting**: Applicant creates application with `status: "approved"` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: Create user profile with extra `isVerified: true` field -> `PERMISSION_DENIED`.
8. **Terminal State Resurrection**: Applicant updates withdrawn application back to `submitted` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Create bookmark with backdated `createdAt` timestamp -> `PERMISSION_DENIED`.
10. **1MB Resource Poisoning**: Create application with `statement` > 1200 characters -> `PERMISSION_DENIED`.
11. **Malformed Document ID**: Write `/applications/` with 200-char or special-char ID -> `PERMISSION_DENIED`.
12. **Unauthorized Bulletin Write**: Regular applicant writes to `/bulletins/{id}` -> `PERMISSION_DENIED`.

## 3. Verification Note
All 12 payloads are blocked by the standalone validation helpers, strict key allowlists, `affectedKeys().hasOnly(...)` update gates, `email_verified == true` requirement, and `resource.data.userId == request.auth.uid` list enforcers in `firestore.rules`.

# Elite Team Security Specification

## 1. Data Invariants
1. Public visitors may only read published records in `siteContent`, `customSections`, `team`, `projects`, `initiatives`, `news`, `events`, and `impactMetrics`.
2. Public visitors may submit `applications` and `contactMessages` only with valid field shapes, bounded string lengths, forced initial status (`"new"` or `"unread"`), empty `adminNotes`, and server timestamp (`request.time`). Public reads, updates, and deletes are strictly forbidden.
3. Administrative privileges require `request.auth != null`, `request.auth.token.email_verified == true`, and either matching the bootstrapped Founder Admin email (`ifeanyihenryokeke71@gmail.com`) or existing in `/admins/{request.auth.uid}`.
4. Unverified emails cannot access administrative routes even if the email string matches.
5. `activityLogs` are append-only by verified admins with `actorUid == request.auth.uid` and `createdAt == request.time`. Updates and deletes are permanently forbidden.
6. Document IDs on single-document operations must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.
7. Media library metadata (`/media/{mediaId}`) is restricted to verified admins. Uploaded files are validated by MIME type, magic bytes, and size limits on the backend Express API with Firebase ID token verification.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unverified Admin Spoof**: `email: "ifeanyihenryokeke71@gmail.com"`, `email_verified: false` writing to `/projects/test` -> `PERMISSION_DENIED`.
2. **Application Self-Acceptance**: Public `create` on `/applications/app1` with `status: "accepted"` -> `PERMISSION_DENIED`.
3. **Application Shadow Field**: Public `create` on `/applications/app2` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Application PII Read**: Anonymous or non-admin `get`/`list` on `/applications` -> `PERMISSION_DENIED`.
5. **Contact Message Tampering**: Non-admin `update` or `delete` on `/contactMessages/msg1` -> `PERMISSION_DENIED`.
6. **Draft News Leak**: Public `list` on `/news` without `published == true` -> `PERMISSION_DENIED`.
7. **Activity Log Forgery**: Admin `create` on `/activityLogs/log1` with `actorUid: "other-uid"` -> `PERMISSION_DENIED`.
8. **Activity Log Deletion**: Admin `delete` on `/activityLogs/log1` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: `create` on `/projects/` with 300-character ID or slashes -> `PERMISSION_DENIED`.
10. **Project Progress Overflow**: Admin `create` on `/projects/p1` with `progress: 150` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Admin `create` on `/news/n1` with client-supplied `createdAt` not matching `request.time` -> `PERMISSION_DENIED`.
12. **Self-Role Escalation**: Non-admin `create` on `/admins/{ownUid}` -> `PERMISSION_DENIED`.

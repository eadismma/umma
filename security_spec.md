# Security Specification — Dondza Educacional LMS Firestore Rules

## 1. Data Invariants
1. **Strict Role Isolation (`users`, `counters`)**: Self-registration on `users/{uid}` only permits `role == 'student'`, `status == 'pending'`, `studentNumber == null`, and `assignedCourseIds == []`. Only `isAdmin()` may provision teacher/admin accounts on create or modify `role`, `status`, `studentNumber`, or `assignedCourseIds`, and only `isAdmin()` may read/write `counters/{counterId}`.
2. **Public vs Private Lesson Split (`lessons`, `lessonVideos`)**: `lessons` contains public metadata (`title`, `durationSeconds`, `globalOrder`, `isFreePreview`) and ONLY stores `freeYoutubeId` when `isFreePreview == true` (the first 2 lessons of a course). Private YouTube IDs live in `lessonVideos/{lessonId}`, readable ONLY by `isAdmin()`, assigned teachers of that course, or active students with a confirmed, activated, and non-expired enrollment + active access code.
3. **Enrollment, Access Duration & Single-Use Access Code Integrity (`enrollments`, `accessCodes`, `courses`)**: Students create `enrollments/{uid}_{courseId}` with `status == 'pending'` and `activated == false`. Only `isAdmin()` confirms enrollments and issues `accessCodes/{code}` with an optional `accessDurationMinutes` limit. Students activate access atomically via `writeBatch` updating `accessCodes/{code}` (`status: 'issued' -> 'activated'`) and `enrollments/{uid}_{courseId}` (`activated: true`, `expiresAt` bounded by `accessDurationMinutes`). Expired or revoked access (`expiresAt <= request.time` or `status == 'revoked'`) immediately blocks `hasActiveCourseAccess(courseId)`. Assigned teachers may update ONLY `accessDurationMinutes`, `previewYoutubeId`, and `updatedAt` on their assigned `courses/{courseId}`.
4. **Sequential Lesson & Module Gating (`progress`, `attempts`)**: Marking lesson N as `completed: true` requires `percent >= 90`, and if `lesson.prevLessonId != null`, requires `progress/{uid}_{prevLessonId}.completed == true`. If `lesson.prevModuleQuizId != null`, requires `attempts/{uid}_{prevModuleQuizId}_passed` to exist.
5. **Certificates & Public Verification (`certificates`)**: Public `get` by exact `certificateCode` is allowed for `/verificar/CODIGO` without exposing `list` queries. Creating a certificate by a student requires `attempts/{uid}_{courseId}_final_passed` to exist. Only `isAdmin()` can revoke (`status: 'revoked'`) certificates.
6. **Help Requests & Settings (`helpRequests`, `settings`)**: Anyone (including unauthenticated users on the login screen) can create a `helpRequests/{id}` with `status == 'open'`, while reads are restricted to owner or `isAdmin()`. `settings/platform` is publicly readable (`get`) for payment instructions and WhatsApp contact, and writable only by `isAdmin()`.
7. **Immutable Timestamps & Path Hardening**: Every single-document operation validates `isValidId(docId)` (`^[a-zA-Z0-9_-]+$`, `<= 128`), enforces `createdAt == request.time` on create, and preserves `createdAt == existing().createdAt` on update.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: User creates `users/{uid}` with `role: 'admin'` or `status: 'active'`.
2. **Student Number Forgery**: User updates `users/{uid}` to set `studentNumber: 'DONDZA0001'`.
3. **Counter Tampering**: Non-admin reads or writes `counters/students`.
4. **Private Video Scraping**: Visitor or pending/unenrolled student calls `get` or `list` on `lessonVideos`.
5. **Enrollment Self-Confirmation**: Student creates or updates `enrollments/{uid}_{courseId}` with `status: 'confirmed'` or `activated: true` without an activated `accessCode`.
6. **Stolen Access Code Activation**: Student A tries to activate an `accessCodes/{code}` issued to Student B (`studentUid != request.auth.uid`).
7. **Sequence Skip Attack**: Student marks lesson 3 `completed: true` while `progress/{uid}_{lesson2Id}.completed` is `false` or missing.
8. **90% Threshold Bypass**: Student marks lesson `completed: true` with `percent: 45`.
9. **Module Gate Bypass**: Student marks first lesson of Module 2 `completed: true` before `attempts/{uid}_{mod1QuizId}_passed` exists.
10. **Certificate Forgery**: Student creates `certificates/FAKE-01` without passing the final exam (`attempts/{uid}_{courseId}_final_passed`).
11. **Certificate Scraping**: Public user runs `list` query on `/certificates`.
12. **Shadow Field / Oversized DoW Attack**: Any write with undeclared keys, invalid IDs, or strings exceeding schema bounds.

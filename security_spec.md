# SutraAI Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}`, `/users/{userId}/reports/{reportId}`, and `/users/{userId}/mentorMessages/{messageId}` is strictly private to `request.auth.uid == userId`. No cross-user reads or blanket `isSignedIn()` reads are permitted.
2. **Master Gate Relational Sync**: Every subcollection write (`reports`, `mentorMessages`) requires the parent `/users/{userId}` document to exist.
3. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Temporal Integrity**: `uid`/`ownerId` and `createdAt` can never change after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. **Bounded Arrays & Strings**: Every string and array is strictly capped in size to prevent resource exhaustion. `unlockedTiers` is strictly allowlisted to `['free', 'level1', 'level2', 'level3']`.
6. **Zero Shadow Fields**: `hasAll` and `hasOnly` enforce exact key sets on create, and `affectedKeys().hasOnly(...)` restricts every update action branch.

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get` on `/users/userA`.
2. **Unverified email write**: Unverified token (`email_verified: false`) attempts `create` on `/users/userA`.
3. **Identity spoofing on create**: User A attempts to create `/users/userA/reports/rep1` with `ownerId: "userB"`.
4. **Shadow field injection**: User A creates `/users/userA` with extra ghost field `isAdmin: true`.
5. **Client timestamp forgery**: User A creates `/users/userA` with `createdAt` not equal to `request.time`.
6. **Oversized ID poisoning**: User A attempts `create` on `/users/userA/reports/${'a'.repeat(200)}`.
7. **Invalid tier injection**: User A updates `/users/userA` with `unlockedTiers: ["free", "superuser"]`.
8. **Immutable field mutation**: User A updates `/users/userA` changing `createdAt` or `uid`.
9. **Orphaned subcollection write**: User A attempts to create `/users/userA/reports/rep1` before `/users/userA` exists.
10. **Oversized string DoW payload**: User A creates a mentor message with `content` length > 5000 characters.
11. **Unbounded array injection**: User A creates a report with `strengths` containing 25 elements (> 8 max).
12. **Immutable report tampering**: User A attempts `update` on an already-created `/users/userA/reports/rep1`.

# Security Specification & Threat Model

## Data Invariants
1. **User Identity Invariant**: A user document at `/users/{userId}` can only be created and updated by the authenticated user whose `request.auth.uid == userId`. User profile ID cannot be changed.
2. **Preset Ownership Invariant**: Presets at `/presets/{presetId}` must have `userId == request.auth.uid`. A user cannot forge another user's `userId`.
3. **Preset Immutability Invariant**: A preset's `id`, `userId`, and `createdAt` cannot be modified after creation.
4. **Boundary Limits**: All string inputs are constrained with strictly enforced maximum character sizes (`name <= 80`, `description <= 300`, `configData <= 50000`).
5. **Public vs Private Isolation**: Users can list/read their own presets or any preset marked `isPublic == true`. Updates and deletes are strictly reserved to the preset owner.
6. **Path Integrity**: Path document IDs must conform to `^[a-zA-Z0-9_\-]+$` and length `<= 128`.

## The Dirty Dozen Payloads (Vulnerability Attempts)
1. **Ghost Field Injection (Shadow Update)**: Attempting to insert `role: "admin"` or `isStaff: true` in `/users/{userId}` during update.
2. **Identity Spoofing on Create**: Creating a preset with `userId: "victim123"` when `auth.uid == "attacker"`.
3. **Tampering with Creator UID**: Updating a preset and attempting to change `userId` to transfer ownership.
4. **Denial-of-Wallet String Bomb**: Injecting a 2MB string into `name` or `configData`.
5. **Path Traversal / Malicious ID**: Using `../../sensitive` or arbitrary special symbols in `presetId`.
6. **Blanket Query Scrape**: Attempting an unconstrained collection list query without matching ownership or public visibility.
7. **Unauthenticated Write**: Creating or modifying presets without a valid authenticated session.
8. **Unverified Email Privilege Escalation**: Attempting admin or write actions without verified credentials when required.
9. **Invalid Category Enumeration**: Passing an unsupported category such as `category: "crypto_miner"` instead of allowed enum values.
10. **Terminal / Immutable Field Overwrite**: Attempting to backdate or falsify `createdAt`.
11. **Cross-User Preset Deletion**: User B attempting to delete a preset created by User A.
12. **Null/Empty Required Fields**: Omitting `configData` or `name` during preset creation.

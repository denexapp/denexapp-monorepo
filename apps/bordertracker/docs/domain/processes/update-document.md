# Process: Update Document

Updates an existing [Document](../entities/document.md) owned by the authenticated user while preserving hierarchy and date invariants.

## Trigger

Server Action `updateDocument` (`src/lib/actions/documents.ts`) — invoked from `/account?tab=documents`.

## Touched Entities

- [Document](../entities/document.md) (read, update)
- [Region](../entities/region.md) (read)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `Document` exists and `Document.userId === session.user.id`.

## Steps

1. Verify session and validate payload (`name`, `expiryDate >= issueDate`, `mainDocumentPage >= 1` only when `mainDocumentId` is set).
2. Fetch target document by `id`; abort with `NOT_FOUND` if missing or `FORBIDDEN` if owned by another user.
3. If `mainDocumentId` is set:
   - Reject `mainDocumentId === id` (`VALIDATION_ERROR`).
   - Verify parent belongs to `session.user.id`.
   - Walk the `mainDocumentId` ancestor chain to ensure setting `mainDocumentId` does not introduce a cycle (`VALIDATION_ERROR`).
4. Update `document` row and revalidate `/account`, `/movements`, and `/dashboard`.

## Postconditions

- The [Document](../entities/document.md) reflects the updated metadata with an acyclic `mainDocumentId` hierarchy.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — target document, region, or parent document does not exist.
- `FORBIDDEN` (403) — target document or parent document belongs to another user.
- `VALIDATION_ERROR` (400) — invalid date range, invalid page number, self-reference, or cycle in `mainDocumentId`.

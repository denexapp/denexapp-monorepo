# Process: Delete Document

Deletes a [Document](../entities/document.md) owned by the authenticated user.

## Trigger

Server Action `deleteDocument` (`src/lib/actions/documents.ts`) — invoked from `/account?tab=documents`.

## Touched Entities

- [Document](../entities/document.md) (read, delete)
- [CrossBorderMovement](../entities/cross-border-movement.md) (indirect `proofOfCrossingDocumentId = null` via `onDelete: set null`, join rows deleted via `onDelete: cascade`)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `Document` exists and `Document.userId === session.user.id`.

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Fetch target document by `id`; abort with `NOT_FOUND` if missing or `FORBIDDEN` if owned by another user.
3. Delete the `document` record (child documents' `mainDocumentId` and movements' `proofOfCrossingDocumentId` become `null`; `crossBorderMovementDocument` join rows cascade automatically).
4. Revalidate `/account`, `/movements`, and `/dashboard`.

## Postconditions

- The [Document](../entities/document.md) is deleted without deleting any [CrossBorderMovement](../entities/cross-border-movement.md) or child documents.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — document does not exist.
- `FORBIDDEN` (403) — document belongs to another user.

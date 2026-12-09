# Process: Create Document

Creates a new travel, identity, immigration, or proof-of-crossing [Document](../entities/document.md) owned by the authenticated user.

## Trigger

Server Action `createDocument` (`src/lib/actions/documents.ts`) — invoked from `/account?tab=documents`.

## Touched Entities

- [Document](../entities/document.md) (read, create)
- [Region](../entities/region.md) (read)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Validate payload: `name` non-empty, `expiryDate >= issueDate` when both provided, `mainDocumentPage >= 1` when provided (requires `mainDocumentId` to be set).
3. If `regionId` is set, verify the [Region](../entities/region.md) exists.
4. If `mainDocumentId` is set, verify the parent [Document](../entities/document.md) exists and belongs to `session.user.id`.
5. Insert the `document` row owned by `session.user.id`.
6. Revalidate `/account`, `/movements`, and `/dashboard` and return the created document.

## Postconditions

- A new [Document](../entities/document.md) exists owned by `session.user.id` and is available for linking in movement forms.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `FORBIDDEN` (403) — `mainDocumentId` belongs to another user.
- `NOT_FOUND` (404) — referenced `regionId` or `mainDocumentId` does not exist.
- `VALIDATION_ERROR` (400) — empty `name`, `expiryDate < issueDate`, `mainDocumentPage < 1`, or `mainDocumentPage` provided without `mainDocumentId`.

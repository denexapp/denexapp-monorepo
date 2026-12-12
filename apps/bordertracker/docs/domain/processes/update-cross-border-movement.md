# Process: Update Cross Border Movement

Updates an existing [CrossBorderMovement](../entities/cross-border-movement.md) owned by the authenticated user and synchronizes its linked documents.

## Trigger

Server Action `updateCrossBorderMovement` (`src/lib/actions/movements.ts`) — invoked by an authenticated user from `/movements` or `/movements/new`.

## Touched Entities

- [CrossBorderMovement](../entities/cross-border-movement.md) (read, update)
- [Region](../entities/region.md) (read)
- [BorderCheckpoint](../entities/border-checkpoint.md) (read, optional create when `newCheckpointName` is provided)
- [Document](../entities/document.md) (read for ownership verification)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `CrossBorderMovement` exists and `CrossBorderMovement.userId === session.user.id`.

## Steps

1. Verify session and validate input payload.
2. Fetch target movement by `id`; abort with `NOT_FOUND` if missing or `FORBIDDEN` if owned by another user.
3. Within a database transaction:
   - Resolve optional `newCheckpointName` (finding or creating custom checkpoint under `session.user.id` and `regionId`).
   - Verify `borderCheckpointId` access (`userId IS NULL` or `session.user.id`) and `regionId` consistency.
   - Verify ownership of `proofOfCrossingDocumentId` and all `documentIds`.
   - Derive `name` via `formatMovementName(type, date)` if submitted `name` is empty.
   - Update `crossBorderMovement` and replace `crossBorderMovementDocument` join rows with the deduplicated `documentIds` set.
4. Revalidate `/dashboard`, `/movements`, `/movements/new`, and `/account`, and return the updated movement.

## Postconditions

- The [CrossBorderMovement](../entities/cross-border-movement.md) and its `crossBorderMovementDocument` links reflect the submitted state.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — target movement does not exist.
- `FORBIDDEN` (403) — target movement or referenced document/checkpoint belongs to another user.
- `VALIDATION_ERROR` (400) — invariant violation (`stampPage < 1`, `number < 1`, or `checkpoint.regionId !== regionId`).
- `CONFLICT` (409) — updated `number` collides with another movement of the same user.

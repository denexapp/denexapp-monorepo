# Process: Delete Border Checkpoint

Deletes a user-owned custom [BorderCheckpoint](../entities/border-checkpoint.md), clearing references on any movements that used it.

## Trigger

Server Action `deleteBorderCheckpoint` (`src/lib/actions/checkpoints.ts`) — invoked from `/account`.

## Touched Entities

- [BorderCheckpoint](../entities/border-checkpoint.md) (read, delete)
- [CrossBorderMovement](../entities/cross-border-movement.md) (indirect `borderCheckpointId = null` via `onDelete: set null`)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `BorderCheckpoint` exists and `BorderCheckpoint.userId === session.user.id` (never predefined).

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Fetch target checkpoint by `id`; abort with `NOT_FOUND` if missing, `FORBIDDEN` if `userId === null` (predefined) or owned by another user.
3. Delete the `borderCheckpoint` record (`CrossBorderMovement.borderCheckpointId` becomes `null` via `onDelete: set null`).
4. Revalidate `/account`, `/movements`, and `/dashboard`.

## Postconditions

- The custom [BorderCheckpoint](../entities/border-checkpoint.md) is removed; historical movements remain intact with `borderCheckpointId = null`.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — checkpoint does not exist.
- `FORBIDDEN` (403) — checkpoint is predefined or owned by another user.

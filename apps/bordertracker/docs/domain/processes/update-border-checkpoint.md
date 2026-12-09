# Process: Update Border Checkpoint

Renames or updates a user-owned custom [BorderCheckpoint](../entities/border-checkpoint.md).

## Trigger

Server Action `updateBorderCheckpoint` (`src/lib/actions/checkpoints.ts`) — invoked from `/account`.

## Touched Entities

- [BorderCheckpoint](../entities/border-checkpoint.md) (read, update)
- [CrossBorderMovement](../entities/cross-border-movement.md) (read for region consistency check)
- [Region](../entities/region.md) (read)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `BorderCheckpoint` exists and `BorderCheckpoint.userId === session.user.id` (never predefined).

## Steps

1. Verify session and validate `name` (trimmed, non-empty) and `regionId`.
2. Fetch target checkpoint by `id`; abort with `NOT_FOUND` if missing, `FORBIDDEN` if `userId === null` (predefined) or owned by another user.
3. If `regionId` changed, check referencing [CrossBorderMovement](../entities/cross-border-movement.md) rows; abort with `CONFLICT` if any referencing movement has a different `regionId`.
4. Check `(regionId, name)` uniqueness against predefined checkpoints and the user's other custom checkpoints; abort with `CONFLICT` on collision.
5. Update `borderCheckpoint` and revalidate `/account`, `/movements`, and `/dashboard`.

## Postconditions

- The custom [BorderCheckpoint](../entities/border-checkpoint.md) reflects the updated `name` and/or `regionId`.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — checkpoint or target region does not exist.
- `FORBIDDEN` (403) — checkpoint is predefined (`userId === null`) or owned by another user.
- `CONFLICT` (409) — duplicate name in region or referencing movements have a conflicting `regionId`.

# Process: Delete Cross Border Movement

Permanently deletes a [CrossBorderMovement](../entities/cross-border-movement.md) owned by the authenticated user.

## Trigger

Server Action `deleteCrossBorderMovement` (`src/lib/actions/movements.ts`) — invoked by an authenticated user from `/movements` or when discarding a draft in `/movements/new`.

## Touched Entities

- [CrossBorderMovement](../entities/cross-border-movement.md) (read, delete)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `CrossBorderMovement` exists and `CrossBorderMovement.userId === session.user.id`.

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Fetch target movement by `id`; abort with `NOT_FOUND` if missing or `FORBIDDEN` if owned by another user.
3. Delete the `crossBorderMovement` record (`crossBorderMovementDocument` rows cascade automatically).
4. Revalidate `/dashboard`, `/movements`, `/movements/new`, and `/account`.

## Postconditions

- The [CrossBorderMovement](../entities/cross-border-movement.md) and its `crossBorderMovementDocument` rows no longer exist.
- Referenced [Region](../entities/region.md), [BorderCheckpoint](../entities/border-checkpoint.md), and [Document](../entities/document.md) records remain intact.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — movement does not exist.
- `FORBIDDEN` (403) — movement belongs to another user.

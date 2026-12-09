# Process: Create Border Checkpoint

Creates a custom [BorderCheckpoint](../entities/border-checkpoint.md) owned by the authenticated user within an existing [Region](../entities/region.md).

## Trigger

Server Action `createBorderCheckpoint` (`src/lib/actions/checkpoints.ts`) — invoked from `/account` or inline inside the movement form.

## Touched Entities

- [BorderCheckpoint](../entities/border-checkpoint.md) (read, create)
- [Region](../entities/region.md) (read)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `Region` exists.

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Validate `name` (trimmed, non-empty) and `regionId` (valid UUID referencing an existing `Region`).
3. Check for an existing predefined checkpoint (`userId IS NULL`) or user custom checkpoint (`userId = session.user.id`) with the same `(regionId, name)` (case-insensitive trim check); abort with `CONFLICT` if found.
4. Insert `borderCheckpoint` with `userId = session.user.id`.
5. Revalidate `/account` and `/movements` and return the created checkpoint.

## Postconditions

- A new custom [BorderCheckpoint](../entities/border-checkpoint.md) exists for `session.user.id` in `regionId`.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `VALIDATION_ERROR` (400) — empty `name` or missing `regionId`.
- `NOT_FOUND` (404) — target `Region` does not exist.
- `CONFLICT` (409) — checkpoint with that name already exists in the selected region (predefined or owned by user).

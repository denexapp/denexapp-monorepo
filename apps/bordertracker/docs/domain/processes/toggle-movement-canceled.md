# Process: Toggle Movement Canceled

Toggles the `canceled` flag in `CrossBorderMovement.additionalStatus` so a planned crossing can be marked canceled or restored as active.

## Trigger

Server Action `toggleMovementCanceled` (`src/lib/actions/movements.ts`) — invoked from `/movements`.

## Touched Entities

- [CrossBorderMovement](../entities/cross-border-movement.md) (read, update)

## Preconditions

- Caller has a valid authenticated session (`session.user.id`).
- Target `CrossBorderMovement` exists and `CrossBorderMovement.userId === session.user.id`.

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Fetch target movement by `id`; abort with `NOT_FOUND` if missing or `FORBIDDEN` if owned by another user.
3. Compute next `additionalStatus`:
   - If `'canceled'` is present, remove `'canceled'`.
   - Otherwise, append `'canceled'` (preserving unique elements).
4. Persist updated `additionalStatus` and `updatedAt`.
5. Revalidate `/movements`, `/movements/new`, and `/account`.

## Postconditions

- `CrossBorderMovement.additionalStatus` reflects the toggled `canceled` state, and movement heuristics and timeline filtering include/exclude the movement accordingly.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `NOT_FOUND` (404) — movement does not exist.
- `FORBIDDEN` (403) — movement belongs to another user.

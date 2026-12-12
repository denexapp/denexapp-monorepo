# Process: Create Cross Border Movement

Creates a new [CrossBorderMovement](../entities/cross-border-movement.md) for the authenticated user, applying domain invariants and optional inline custom checkpoint creation.

## Trigger

Server Action `createCrossBorderMovement` (`src/lib/actions/movements.ts`) — invoked by an authenticated user from `/movements/new`.

## Touched Entities

- [CrossBorderMovement](../entities/cross-border-movement.md) (create)
- [Region](../entities/region.md) (read)
- [BorderCheckpoint](../entities/border-checkpoint.md) (read, optional create when `newCheckpointName` is provided)
- [Document](../entities/document.md) (read for ownership verification)

## Preconditions

- Caller has a valid authenticated Better Auth session (`session.user.id`).
- Form defaults may be precomputed via `computeMovementDefaults` (`src/lib/domain/heuristics.ts`):
  - `number`: `max(number) + 1` for the user (or `1` if none).
  - `type`: alternates from the user's latest non-canceled movement (`arrival` -> `departure`, `departure` -> `arrival`, default `departure`).
  - `regionId`: latest movement's `regionId` if it was an `arrival`, otherwise matched from `x-vercel-ip-country` header.
  - `date`: estimated from `x-vercel-ip-timezone` header (or client local date).
  - `way`: copied from the latest non-canceled movement's `way` when available.
  - `name`: formatted as `⏪ DD.MM.YYYY` (`arrival`) or `⏩ DD.MM.YYYY` (`departure`).

## Steps

1. Verify session; abort with `UNAUTHORIZED` if missing.
2. Validate payload (`type`, `date`, `isDatetime`, optional `way`, `additionalStatus`, optional `stampPage >= 1`, optional `number >= 1`, optional `regionId`, optional `borderCheckpointId` or `newCheckpointName`, optional `proofOfCrossingDocumentId`, `documentIds`).
3. Within a database transaction:
   - If `number` is omitted, compute `max(number) + 1` (or `1`) for `session.user.id`.
   - If `name` is blank, derive it via `formatMovementName(type, date)`.
   - If `newCheckpointName` is provided and `regionId` is set, find or create a custom [BorderCheckpoint](../entities/border-checkpoint.md) owned by `session.user.id` in `regionId`.
   - Verify any referenced `borderCheckpointId` is either predefined (`userId IS NULL`) or owned by `session.user.id`, and if `regionId` is set, `checkpoint.regionId === regionId`.
   - Verify `proofOfCrossingDocumentId` and every `documentId` in `documentIds` belong to `session.user.id`.
   - Insert the `crossBorderMovement` row and deduplicated `crossBorderMovementDocument` join rows.
4. Revalidate `/dashboard`, `/movements`, `/movements/new`, and `/account`, and return the created movement.

## Postconditions

- A new [CrossBorderMovement](../entities/cross-border-movement.md) exists owned by `session.user.id` with a unique `(userId, number)`.
- Linked `crossBorderMovementDocument` records exist for all submitted `documentIds`.

## Errors & Edge Cases

- `UNAUTHORIZED` (401) — missing session.
- `FORBIDDEN` (403) — referenced checkpoint or document belongs to another user.
- `VALIDATION_ERROR` (400) — missing required fields, `stampPage < 1`, `number < 1`, or `checkpoint.regionId !== regionId`.
- `CONFLICT` (409) — `number` already exists for `session.user.id`.

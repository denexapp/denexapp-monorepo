# BorderCheckpoint

Represents a specific physical port of entry or exit (airport, rail station, land crossing, or seaport) located in a region. May be predefined (`userId = null`) or custom to a specific user.

## Fields

| Field       | Type        | Required | Constraints / Relation                                          | Description                                                                     |
| :---------- | :---------- | :------: | :-------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| `id`        | `UUID`      |   yes    | PK                                                              | Unique identifier                                                               |
| `name`      | `string`    |   yes    | non-empty                                                       | Checkpoint name (e.g., `Мамлютка`, `Almaty Airport (ALA)`)                      |
| `regionId`  | `UUID`      |   yes    | FK -> [Region](./region.md)`(id)`, `onDelete: restrict`         | Region where this checkpoint is located                                         |
| `userId`    | `string`    |    no    | FK -> `user(id)` (`src/db/auth-schema.ts`), `onDelete: cascade` | `null` for predefined shared checkpoints; owning user ID for custom checkpoints |
| `createdAt` | `Timestamp` |   yes    | default `now()`                                                 | Creation time (UTC)                                                             |
| `updatedAt` | `Timestamp` |   yes    | default `now()`                                                 | Last update time (UTC)                                                          |

## Relations

- **belongsTo** [Region](./region.md) (`BorderCheckpoint.regionId -> Region.id`, `onDelete: restrict`)
- **belongsTo** `User` (optional; `BorderCheckpoint.userId -> user.id`, `onDelete: cascade`)
- **hasMany** [CrossBorderMovement](./cross-border-movement.md) (`CrossBorderMovement.borderCheckpointId -> BorderCheckpoint.id`, `onDelete: set null`)

## Invariants

- MUST: Every `BorderCheckpoint` MUST belong to exactly one [Region](./region.md).
- MUST: `(regionId, name)` MUST be unique among predefined checkpoints (`userId IS NULL`).
- MUST: `(userId, regionId, name)` MUST be unique among custom checkpoints (`userId IS NOT NULL`), and a user SHOULD NOT create a custom checkpoint duplicating a predefined `(regionId, name)` in the same region.
- NEVER: Allow a user to modify or delete a predefined checkpoint (`userId === null`) or another user's custom checkpoint.
- NEVER: Reassign `regionId` if existing [CrossBorderMovement](./cross-border-movement.md) records referencing this checkpoint have a different `regionId`.

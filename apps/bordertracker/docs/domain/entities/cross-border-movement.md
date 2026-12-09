# CrossBorderMovement

Represents a single border-crossing event (entering or leaving a region) recorded by a user.

## Fields

| Field                       | Type                         | Required | Constraints / Relation                                                                            | Description                                                                      |
| :-------------------------- | :--------------------------- | :------: | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------- |
| `id`                        | `UUID`                       |   yes    | PK                                                                                                | Unique identifier                                                                |
| `userId`                    | `string`                     |   yes    | FK -> `user(id)` (`src/db/auth-schema.ts`), `onDelete: cascade`                                   | Owning user                                                                      |
| `number`                    | `integer`                    |   yes    | `>= 1`, unique per `userId`                                                                       | Sequential movement index for ordering                                           |
| `name`                      | `string`                     |   yes    | non-empty                                                                                         | Display label (e.g., `⏪ 23.09.2022` for arrival, `⏩ 12.12.2022` for departure) |
| `date`                      | `Timestamp`                  |   yes    | ISO-8601 date or datetime                                                                         | Date (and optional time) of the crossing                                         |
| `isDatetime`                | `boolean`                    |   yes    | default `false`                                                                                   | Whether `date` includes a meaningful time component                              |
| `type`                      | `MovementType`               |   yes    | `arrival \| departure` (see [Glossary](../glossary.md#movementtype))                              | Direction of crossing                                                            |
| `way`                       | `TransportMode`              |    no    | `car \| train \| bus \| plane \| ferry \| walking` (see [Glossary](../glossary.md#transportmode)) | Mode of transport used                                                           |
| `additionalStatus`          | `MovementAdditionalStatus[]` |   yes    | default `[]`, unique elements (see [Glossary](../glossary.md#movementadditionalstatus))           | Optional qualifiers (`transfer`, `transit_without_visa`, `canceled`)             |
| `stampPage`                 | `integer`                    |    no    | `>= 1`                                                                                            | Passport page number where the border stamp was placed                           |
| `regionId`                  | `UUID`                       |    no    | FK -> [Region](./region.md)`(id)`, `onDelete: restrict`                                           | Region entered or exited                                                         |
| `borderCheckpointId`        | `UUID`                       |    no    | FK -> [BorderCheckpoint](./border-checkpoint.md)`(id)`, `onDelete: set null`                      | Specific port of entry or exit                                                   |
| `proofOfCrossingDocumentId` | `UUID`                       |    no    | FK -> [Document](./document.md)`(id)`, `onDelete: set null`                                       | Supporting document proving the crossing occurred                                |
| `createdAt`                 | `Timestamp`                  |   yes    | default `now()`                                                                                   | Creation time (UTC)                                                              |
| `updatedAt`                 | `Timestamp`                  |   yes    | default `now()`                                                                                   | Last update time (UTC)                                                           |

## Relations

- **belongsTo** `User` (`CrossBorderMovement.userId -> user.id`, `onDelete: cascade`)
- **belongsTo** [Region](./region.md) (`CrossBorderMovement.regionId -> Region.id`, `onDelete: restrict`)
- **belongsTo** [BorderCheckpoint](./border-checkpoint.md) (`CrossBorderMovement.borderCheckpointId -> BorderCheckpoint.id`, `onDelete: set null`)
- **belongsTo** [Document](./document.md) (`CrossBorderMovement.proofOfCrossingDocumentId -> Document.id`, `onDelete: set null`) — role: proof of crossing
- **manyToMany** [Document](./document.md) (via `crossBorderMovementDocument(movementId, documentId)`, `onDelete: cascade` on both FKs) — role: docs presented at border control

## State Transitions

- `active` -> `canceled` (adds `'canceled'` to `additionalStatus` via [Toggle Movement Canceled](../processes/toggle-movement-canceled.md))
- `canceled` -> `active` (removes `'canceled'` from `additionalStatus` via [Toggle Movement Canceled](../processes/toggle-movement-canceled.md))

## Invariants

- MUST: If `borderCheckpointId` and `regionId` are both set, `BorderCheckpoint.regionId` MUST equal `CrossBorderMovement.regionId`.
- MUST: When `borderCheckpointId` is set, the referenced [BorderCheckpoint](./border-checkpoint.md) MUST have `userId === null` (predefined) OR `userId === CrossBorderMovement.userId` (the user's own custom checkpoint).
- MUST: Any [Document](./document.md) linked via `proofOfCrossingDocumentId` or `crossBorderMovementDocument` MUST belong to the same `userId` as the `CrossBorderMovement`.
- MUST: `stampPage`, when provided, MUST be a positive integer (`>= 1`).
- NEVER: Allow duplicate `(movementId, documentId)` pairs in `crossBorderMovementDocument`.
- NEVER: Include movements tagged with `canceled` in `additionalStatus` when calculating completed stay durations or day-count totals.

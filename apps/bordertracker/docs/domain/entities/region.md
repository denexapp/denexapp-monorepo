# Region

Represents a country or distinct immigration territory referenced by border crossings, checkpoints, and documents.

## Fields

| Field       | Type        | Required | Constraints / Relation                            | Description                       |
| :---------- | :---------- | :------: | :------------------------------------------------ | :-------------------------------- |
| `id`        | `UUID`      |   yes    | PK                                                | Unique identifier                 |
| `name`      | `string`    |   yes    | non-empty, unique                                 | Display name (e.g., `Kazakhstan`) |
| `isoCode`   | `string`    |   yes    | unique, uppercase ISO 3166-1 alpha-2 (e.g., `KZ`) | Standardized region code          |
| `icon`      | `string`    |    no    | flag emoji (e.g., `🇰🇿`)                           | Visual flag indicator             |
| `createdAt` | `Timestamp` |   yes    | default `now()`                                   | Creation time (UTC)               |
| `updatedAt` | `Timestamp` |   yes    | default `now()`                                   | Last update time (UTC)            |

## Relations

- **hasMany** [BorderCheckpoint](./border-checkpoint.md) (`BorderCheckpoint.regionId -> Region.id`, `onDelete: restrict`)
- **hasMany** [CrossBorderMovement](./cross-border-movement.md) (`CrossBorderMovement.regionId -> Region.id`, `onDelete: restrict`)
- **hasMany** [Document](./document.md) (`Document.regionId -> Region.id`, `onDelete: restrict`)

## Invariants

- MUST: `isoCode` MUST be a valid, unique, uppercase ISO 3166-1 code.
- NEVER: Delete a `Region` while it is referenced by any [BorderCheckpoint](./border-checkpoint.md), [CrossBorderMovement](./cross-border-movement.md), or [Document](./document.md).

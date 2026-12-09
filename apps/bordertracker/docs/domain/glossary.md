# Domain Glossary

## Terms

- **Cross Border Movement**: A single recorded border-crossing event representing either an entry (`arrival`) into or an exit (`departure`) from a [Region](./entities/region.md).
- **Region**: A sovereign country or distinct immigration territory (e.g., Kazakhstan, Hong Kong) identified by an ISO 3166-1 code.
- **Border Checkpoint**: A specific port of entry or exit (airport, rail station, land crossing, seaport) belonging to a [Region](./entities/region.md). May be predefined (`userId = null`) or custom to a user (`userId != null`).
- **Predefined Checkpoint**: A shared [BorderCheckpoint](./entities/border-checkpoint.md) with `userId = null` seeded for all users and read-only in user workflows.
- **Custom Checkpoint**: A user-created [BorderCheckpoint](./entities/border-checkpoint.md) with `userId` set to the owning user, editable and deletable only by that user.
- **Movement Heuristics**: Server-side and client-side default estimation rules when creating a [CrossBorderMovement](./entities/cross-border-movement.md) (alternating direction defaulting to `departure`, previous arrival's region with `x-vercel-ip-country` fallback, `x-vercel-ip-timezone` date fallback, previous `way`, sequential `number`, and `⏪/⏩ DD.MM.YYYY` name format).
- **Document**: An official travel, identity, immigration, or evidentiary record (passport, visa, e-Visa/ETA, digital arrival card, entry slip, residence permit, border crossing statement).
- **Docs on Border Control**: The set of one or more [Document](./entities/document.md) records presented to officers during a [CrossBorderMovement](./entities/cross-border-movement.md) (e.g., passport + visa + arrival card).
- **Proof of Crossing**: An optional [Document](./entities/document.md) that formally proves one or more crossings occurred (e.g., an official border crossing statement or entry slip).
- **Main Document**: A parent [Document](./entities/document.md) that physically contains or anchors another document (e.g., a passport containing a visa sticker on a specific page).
- **User**: An authenticated account owner defined in Better Auth (`src/db/auth-schema.ts`, table `user`). Owns personal [CrossBorderMovement](./entities/cross-border-movement.md) and [Document](./entities/document.md) records.

## Shared Enums

### `MovementType`

Direction of a [CrossBorderMovement](./entities/cross-border-movement.md).

- `arrival` — entering the target region.
- `departure` — leaving the target region.

### `TransportMode`

Mode of transport used to cross the border (`Way` in the source model).

- `car` — private or hired passenger vehicle.
- `train` — rail transport.
- `bus` — coach or bus transport.
- `plane` — air travel.
- `ferry` — maritime ferry or boat.
- `walking` — pedestrian crossing.

### `MovementAdditionalStatus`

Optional multi-select qualifiers attached to a [CrossBorderMovement](./entities/cross-border-movement.md).

- `transfer` — connecting transfer movement.
- `transit_without_visa` — entry or transit under a visa-free transit regime.
- `canceled` — movement was canceled and did not take place as planned.

## Error Codes

| Code               | HTTP | Meaning                                                                                                            |
| :----------------- | :--: | :----------------------------------------------------------------------------------------------------------------- |
| `UNAUTHORIZED`     | 401  | Caller has no valid authenticated session                                                                          |
| `FORBIDDEN`        | 403  | Authenticated caller does not own the target resource or attempted to mutate a predefined record                   |
| `NOT_FOUND`        | 404  | Target entity does not exist or is not accessible to the caller                                                    |
| `VALIDATION_ERROR` | 400  | Input violates field constraints or domain invariants                                                              |
| `CONFLICT`         | 409  | Operation conflicts with existing data (e.g., duplicate ISO code, duplicate checkpoint name, or restricted delete) |

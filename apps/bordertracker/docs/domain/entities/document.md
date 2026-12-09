# Document

Represents a travel, identity, immigration, or proof-of-crossing document (such as a passport, visa, e-Visa/ETA, digital arrival card, entry slip, residence permit, or border crossing statement).

## Fields

| Field              | Type        | Required | Constraints / Relation                                          | Description                                                                                    |
| :----------------- | :---------- | :------: | :-------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `id`               | `UUID`      |   yes    | PK                                                              | Unique identifier                                                                              |
| `userId`           | `string`    |   yes    | FK -> `user(id)` (`src/db/auth-schema.ts`), `onDelete: cascade` | Owning user                                                                                    |
| `name`             | `string`    |   yes    | non-empty                                                       | Document title (e.g., `International passport`, `Chinese Visa 1`, `Border crossing statement`) |
| `number`           | `string`    |    no    | —                                                               | Official document number (`No` in source model)                                                |
| `issueDate`        | `Date`      |    no    | ISO-8601 date                                                   | Date the document was issued                                                                   |
| `expiryDate`       | `Date`      |    no    | ISO-8601 date, `>= issueDate` when both set                     | Date the document expires                                                                      |
| `regionId`         | `UUID`      |    no    | FK -> [Region](./region.md)`(id)`, `onDelete: restrict`         | Issuing region                                                                                 |
| `mainDocumentId`   | `UUID`      |    no    | FK -> [Document](./document.md)`(id)`, `onDelete: set null`     | Parent document containing this document (e.g., passport holding a visa)                       |
| `mainDocumentPage` | `integer`   |    no    | `>= 1`                                                          | Page number in `mainDocumentId` where this document is affixed                                 |
| `scans`            | `string[]`  |   yes    | default `[]`                                                    | Stored file references/URLs for scans or photos of the document                                |
| `createdAt`        | `Timestamp` |   yes    | default `now()`                                                 | Creation time (UTC)                                                                            |
| `updatedAt`        | `Timestamp` |   yes    | default `now()`                                                 | Last update time (UTC)                                                                         |

## Relations

- **belongsTo** `User` (`Document.userId -> user.id`, `onDelete: cascade`)
- **belongsTo** [Region](./region.md) (`Document.regionId -> Region.id`, `onDelete: restrict`)
- **belongsTo** [Document](./document.md) (`Document.mainDocumentId -> Document.id`, `onDelete: set null`) — parent/container document
- **hasMany** [Document](./document.md) (`Document.mainDocumentId -> Document.id`, `onDelete: set null`) — child documents affixed to or nested under this document
- **manyToMany** [CrossBorderMovement](./cross-border-movement.md) (via `crossBorderMovementDocument(movementId, documentId)`, `onDelete: cascade` on both FKs) — role: used at border control
- **hasMany** [CrossBorderMovement](./cross-border-movement.md) (`CrossBorderMovement.proofOfCrossingDocumentId -> Document.id`, `onDelete: set null`) — role: proof of crossing

## Invariants

- MUST: When both `issueDate` and `expiryDate` are present, `expiryDate` MUST be on or after `issueDate`.
- MUST: When `mainDocumentId` is set, the referenced `Document` MUST belong to the same `userId`.
- MUST: `mainDocumentPage`, when provided, MUST be a positive integer (`>= 1`) and `mainDocumentId` SHOULD be set.
- NEVER: Set `mainDocumentId` to the document's own `id` or create a cycle in the `mainDocumentId` hierarchy.

# Domain Documentation Templates

Copy and adapt these templates when creating files under `docs/domain/`.

---

## 1. Router (`README.md`)

```markdown
# Domain Documentation

> Entry point for agents and developers. Read only the files relevant to your task.

## Entities

- [EntityName](./entities/entity-name.md) — one-line summary of responsibility.

## Processes

- [Verb Noun](./processes/verb-noun.md) — one-line summary of trigger and outcome.

## Shared

- [Glossary](./glossary.md) — domain terms, shared enums, and error codes.
```

---

## 2. Glossary (`glossary.md`)

```markdown
# Domain Glossary

## Terms

- **Term**: Short, unambiguous definition used across docs and code.

## Shared Enums

### `ExampleStatus`

- `draft` — created, editable, not yet finalized.
- `active` — finalized and in effect.
- `archived` — read-only historical record.

## Error Codes

| Code            | HTTP | Meaning                                                 |
| :-------------- | :--: | :------------------------------------------------------ |
| `NOT_FOUND`     | 404  | Target entity does not exist or is inaccessible         |
| `INVALID_STATE` | 409  | Operation is not allowed in the entity's current status |
```

---

## 3. Entity (`entities/<entity>.md`)

```markdown
# EntityName

One-sentence description of what this entity represents.

## Fields

| Field       | Type            | Required | Constraints / Relation                                  | Description             |
| :---------- | :-------------- | :------: | :------------------------------------------------------ | :---------------------- |
| `id`        | `UUID`          |   yes    | PK                                                      | Unique identifier       |
| `parentId`  | `UUID`          |   yes    | FK -> [Parent](./parent.md)`(id)`, `onDelete: restrict` | Owning parent           |
| `status`    | `ExampleStatus` |   yes    | `draft \| active \| archived`                           | Current lifecycle state |
| `createdAt` | `Timestamp`     |   yes    | default `now()`                                         | Creation time (UTC)     |

## Relations

- **belongsTo** [Parent](./parent.md) (`EntityName.parentId -> Parent.id`, `onDelete: restrict`)
- **hasMany** [Child](./child.md) (`Child.entityId -> EntityName.id`, `onDelete: cascade`)

## State Transitions

- `draft` -> `active` (via [Activate Entity](../processes/activate-entity.md))
- `active` -> `archived` (via [Archive Entity](../processes/archive-entity.md))

## Invariants

- MUST: State a mandatory rule that must always hold.
- NEVER: State a forbidden mutation or invalid combination.
```

---

## 4. Process (`processes/<verb-noun>.md`)

```markdown
# Process: Verb Noun

One-sentence description of the business goal.

## Trigger

`POST /api/resource` | scheduled job | domain event — who or what starts it.

## Touched Entities

- [EntityA](../entities/entity-a.md) (read)
- [EntityB](../entities/entity-b.md) (create)
- [EntityC](../entities/entity-c.md) (update)

## Preconditions

- Caller has permission / role `...`.
- `EntityA.status === active`.

## Steps

1. Validate input payload and preconditions.
2. Perform primary state change (note transaction boundaries if multiple writes).
3. Emit side effects or return resulting payload.

## Postconditions

- `EntityB` exists in status `draft`.
- `EntityC` reflects updated state.

## Errors & Edge Cases

- `INVALID_STATE` (409) — abort without partial writes.
- Duplicate request / idempotency — describe expected behavior.
```

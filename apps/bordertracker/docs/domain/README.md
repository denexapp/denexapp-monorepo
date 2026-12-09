# Domain Documentation

> Entry point for agents and developers working on `bordertracker`. Read only the files relevant to your task.

## Entities

- [CrossBorderMovement](./entities/cross-border-movement.md) — a single arrival or departure event across a region's border.
- [Region](./entities/region.md) — a country or territory identified by ISO 3166-1 code.
- [BorderCheckpoint](./entities/border-checkpoint.md) — a predefined or user-custom port of entry or exit within a region.
- [Document](./entities/document.md) — a travel, identity, immigration, or proof-of-crossing document.

## Processes

- [Create Cross Border Movement](./processes/create-cross-border-movement.md) — Server Action creating a movement with legacy heuristics, inline checkpoint creation, and document links.
- [Update Cross Border Movement](./processes/update-cross-border-movement.md) — Server Action updating a movement and synchronizing linked documents.
- [Delete Cross Border Movement](./processes/delete-cross-border-movement.md) — Server Action deleting a movement owned by the user.
- [Toggle Movement Canceled](./processes/toggle-movement-canceled.md) — Server Action toggling the `canceled` status on a movement.
- [Create Border Checkpoint](./processes/create-border-checkpoint.md) — Server Action creating a user-owned custom checkpoint in a region.
- [Update Border Checkpoint](./processes/update-border-checkpoint.md) — Server Action renaming or updating a user-owned custom checkpoint.
- [Delete Border Checkpoint](./processes/delete-border-checkpoint.md) — Server Action deleting a user-owned custom checkpoint.
- [Create Document](./processes/create-document.md) — Server Action creating a user-owned travel or evidentiary document.
- [Update Document](./processes/update-document.md) — Server Action updating a user-owned document with date and cycle validation.
- [Delete Document](./processes/delete-document.md) — Server Action deleting a user-owned document.

## Shared

- [Glossary](./glossary.md) — domain terms, shared enums, and error codes.

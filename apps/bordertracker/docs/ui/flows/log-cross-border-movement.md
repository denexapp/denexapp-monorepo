# Flow: Log Cross Border Movement

End-to-end user journey for logging a new border crossing with legacy heuristics, optional inline custom checkpoint creation, and document linking.

## Entry Points

- [Dashboard](../pages/dashboard.md) -> clicks "+ Add movement"
- [Movements](../pages/movements.md) -> clicks "+ Add movement"

## Steps

1. **Open Modal**: `MovementFormDialog` opens prefilled with server-computed `MovementDefaults` (`number`, alternating `type`, guessed `regionId`, estimated `date`, previous `way`, formatted `name`).
2. **Adjust Crossing Details**: User confirms or changes `type`, `date` (and optional `isDatetime`), `regionId`, `way`, `stampPage`, and `additionalStatus`.
3. **Select or Create Checkpoint**: User selects a checkpoint in the chosen `regionId` or toggles "+ Add custom checkpoint" to enter a new checkpoint name inline.
4. **Link Documents (Optional)**: User selects `documentIds` (Docs on Border Control) and/or `proofOfCrossingDocumentId`.
5. **Submit**: Client invokes [Create Cross Border Movement](../../domain/processes/create-cross-border-movement.md). On success, the dialog closes, `router.refresh()` reloads updated movements and dashboard summary metrics.

## State & Navigation Rules

- **State handoff**: Heuristics are computed on the server at page render (`getMovementDefaultsForUser`) and passed to client state; mutations persist to Neon Postgres and revalidate `/dashboard` and `/movements`.
- **Cancel / Close**: Closing `MovementFormDialog` discards unsaved form edits without mutating server data.

## Invariants

- MUST: Auto-update `name` (`⏪/⏩ DD.MM.YYYY`) when `type` or `date` changes unless the user has manually edited `name`.
- MUST: Clear or reset `borderCheckpointId` if the user changes `regionId` to a region that does not own the selected checkpoint.

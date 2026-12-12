# Flow: Log Cross Border Movement

End-to-end 5-step user journey on `/movements/new` for logging a new border crossing with legacy heuristics, per-step database persistence, optional inline custom checkpoint creation, and document linking.

## Entry Points

- [Root](../layouts/root.md) (`SiteHeader`) -> clicks "+ Add movement" (navigates to `/movements/new`)
- [Home](../pages/home.md) (when authenticated) -> clicks "+ Add movement" (navigates to `/movements/new`)
- [Movements](../pages/movements.md) -> clicks "+ Add movement" or "+ Log your first movement" (navigates to `/movements/new`)

## Steps

1. **Step 1 — Direction & Date (`basics`) on [New Movement](../pages/new-movement.md)**: Prefilled with server-computed `MovementDefaults` (`type`, estimated `date`). Submitting creates the record via [Create Cross Border Movement](../../domain/processes/create-cross-border-movement.md) (or updates it via [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md) if revisited), updates the URL to `?id=<uuid>&step=location` via `router.replace`, and advances to Step 2.
2. **Step 2 — Region & Checkpoint (`location`)**: Prefilled with heuristic `regionId` until Step 2 is saved. User picks a `regionId` and an existing checkpoint in that region or enters a custom checkpoint inline, then saves via [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md) and advances to Step 3 (`?id=<uuid>&step=transport`).
3. **Step 3 — Transport Mode (`transport`)**: Prefilled with heuristic `way` until Step 3 is saved. User selects a `TransportMode` (or `Unspecified`), saves via [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md), and advances to Step 4 (`?id=<uuid>&step=documents`).
4. **Step 4 — Documents & Stamp (`documents`)**: User links `documentIds` (Docs on Border Control), optional `proofOfCrossingDocumentId`, and optional `stampPage`, saves via [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md), and advances to Step 5 (`?id=<uuid>&step=details`).
5. **Step 5 — Details & Review (`details`)**: Displays a saved summary of Steps 1–4 with quick jump-back links and allows editing `name`, `number`, and `additionalStatus`. Submitting "Save & finish" persists via [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md), navigates to `/movements`, and calls `router.refresh()`.

## State & Navigation Rules

- **State handoff**: Step 1 persists a real `CrossBorderMovement` row to Neon Postgres and records its `id` and active `step` in the URL query string (`?id=<uuid>&step=<step>`) via `router.replace`, allowing reloads or deep links to resume mid-flow while excluding the draft itself when recomputing heuristic defaults.
- **Back / Done for now / Discard**:
  - Before Step 1 saves, clicking `Cancel` returns to `/movements` with zero database writes.
  - After Step 1 saves, clicking `Back` or unlocked stepper steps navigates between steps without creating duplicates; clicking `Done for now` exits to `/movements` keeping saved progress; clicking `Discard` confirms and deletes the draft via [Delete Cross Border Movement](../../domain/processes/delete-cross-border-movement.md).

## Invariants

- MUST: Persist changes on every step transition and disable Steps 2–5 until Step 1 returns a persisted movement `id`.
- MUST: Auto-update `name` (`⏪/⏩ DD.MM.YYYY`) when revisiting Step 1 and changing `type` or `date` if the existing `name` is still auto-generated.
- MUST: Clear or reset `borderCheckpointId` if the user changes `regionId` to a region that does not own the selected checkpoint.
- NEVER: Re-create a duplicate movement when revisiting Step 1 or navigating back with browser history.

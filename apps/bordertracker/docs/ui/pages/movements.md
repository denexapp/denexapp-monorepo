# Page: Movements

Authenticated cross-border movements timeline with search, multi-facet filtering, edit modal, cancel toggle, delete confirmation, and entry link to the add-movement flow.

## Route Contract

- **Path**: `/movements`
- **Source**: `src/app/movements/page.tsx` (Server Component gate + data loader) + `src/app/movements/movements-client.tsx` (`'use client'`)
- **Layout**: [Root](../layouts/root.md)
- **Access**: Authenticated (`auth.api.getSession`)
- **Params**: None
- **Search Params**: `?q=<string>&type=arrival|departure&region=<uuid>&way=<TransportMode>&canceled=1` (all optional)

## Domain Links

- **Reads**: [CrossBorderMovement](../../domain/entities/cross-border-movement.md), [Region](../../domain/entities/region.md), [BorderCheckpoint](../../domain/entities/border-checkpoint.md), [Document](../../domain/entities/document.md)
- **Triggers**: [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md), [Toggle Movement Canceled](../../domain/processes/toggle-movement-canceled.md), [Delete Cross Border Movement](../../domain/processes/delete-cross-border-movement.md), [Create Border Checkpoint](../../domain/processes/create-border-checkpoint.md)

## Composition (Regions)

1. **Header Bar**: Page title, active/total count `Badge`, and "+ Add movement" `Button` linking to `/movements/new`.
2. **Filter Bar (`CiriUi`, `elevation="surface1"`)**:
   - Search `Input` (matches movement `name`, `#number`, region name/ISO, checkpoint name).
   - Direction `Select` (`all`, `arrival`, `departure`).
   - Region `Select` (`all` + regions).
   - Transport mode `Select` (`all` + `TransportMode` options).
   - `Checkbox` ("Show canceled movements", defaults checked so canceled crossings are visible with a `Canceled` badge unless unchecked or filtered).
   - "Reset filters" `Button` when any filter is active.
3. **Timeline List**: Cards ordered by `number DESC, date DESC` displaying:
   - `#number`, `name`, formatted `date` (and time when `isDatetime`), direction `Badge` (`success` for arrival, `accent` for departure).
   - Region flag + name, checkpoint name, transport mode `Badge`, `stampPage` badge (if set), `additionalStatus` badges (`danger` for `canceled`, `warning` for `transfer` / `transit_without_visa`).
   - Linked `Document` chips (Docs on Border Control & Proof of Crossing).
   - Row action buttons: "Edit", "Cancel" / "Restore", and "Delete".
4. **Dialogs**:
   - `MovementFormDialog` (Edit mode prefilled from the selected movement, with inline "+ Add custom checkpoint" support).
   - Delete Confirmation `Dialog` confirming permanent deletion.

## Actions

| Action           | Trigger                                               | Target / Process                                                                       | Success Behavior                                        | Error Behavior                                            |
| :--------------- | :---------------------------------------------------- | :------------------------------------------------------------------------------------- | :------------------------------------------------------ | :-------------------------------------------------------- |
| Filter movements | Change search, selects, or canceled toggle            | Client filter + URL `router.replace` sync                                              | Timeline updates immediately                            | N/A                                                       |
| Add movement     | Click "+ Add movement" or "+ Log your first movement" | `/movements/new` ([New Movement](./new-movement.md))                                   | Client navigation                                       | N/A                                                       |
| Edit movement    | Click "Edit" on row and submit `MovementFormDialog`   | [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md) | Close dialog, show status `Callout`, `router.refresh()` | Show `Callout` (`variant="danger"`) inside dialog         |
| Cancel / Restore | Click "Cancel" or "Restore" on row                    | [Toggle Movement Canceled](../../domain/processes/toggle-movement-canceled.md)         | Show status `Callout`, `router.refresh()`               | Show `Callout` (`variant="danger"`) at top of page        |
| Delete movement  | Click "Delete" and confirm in `Dialog`                | [Delete Cross Border Movement](../../domain/processes/delete-cross-border-movement.md) | Close dialog, show status `Callout`, `router.refresh()` | Show `Callout` (`variant="danger"`) inside confirm dialog |

## UI States

| State                    | Condition                                                   | Behavior                                                                                |
| :----------------------- | :---------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| Loading                  | `pendingId !== null` or `isSubmitting`                      | Disable affected row buttons / edit form submit button while mutation runs              |
| Empty (No data)          | User has 0 movements total                                  | Render onboarding card with "+ Log your first movement" CTA linking to `/movements/new` |
| Empty (Filtered)         | `movements.length > 0` and `filteredMovements.length === 0` | Render "No movements match your filters" with "Reset filters" `Button`                  |
| Error                    | Server Action returns `{ ok: false }`                       | Render `Callout` (`variant="danger"`)                                                   |
| Unauthorized / Not Found | `!session` in `page.tsx`                                    | Render `AccessDeniedCard` with `role="alert"` and direct passkey auth buttons           |

## Invariants

- MUST: Filter the checkpoint `Select` in `MovementFormDialog` to checkpoints matching the currently selected `regionId`.
- NEVER: Expose another user's movements, custom checkpoints, or documents.

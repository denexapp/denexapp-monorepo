# Page: New Movement

Authenticated 5-step wizard for creating a cross-border movement and persisting progress to the database on every step.

## Route Contract

- **Path**: `/movements/new`
- **Source**: `src/app/movements/new/page.tsx` (Server Component gate + data loader) + `src/app/movements/new/new-movement-flow-client.tsx` (`'use client'`)
- **Layout**: [Root](../layouts/root.md)
- **Access**: Authenticated (`auth.api.getSession`)
- **Params**: None
- **Search Params**: `?id=<uuid>&step=basics|location|transport|documents|details&from=dashboard|movements` (all optional)

## Domain Links

- **Reads**: [CrossBorderMovement](../../domain/entities/cross-border-movement.md), [Region](../../domain/entities/region.md), [BorderCheckpoint](../../domain/entities/border-checkpoint.md), [Document](../../domain/entities/document.md)
- **Triggers**: [Create Cross Border Movement](../../domain/processes/create-cross-border-movement.md), [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md), [Delete Cross Border Movement](../../domain/processes/delete-cross-border-movement.md), [Create Border Checkpoint](../../domain/processes/create-border-checkpoint.md)

## Composition (Regions)

1. **Top Navigation Row**: Back link (`← Back to movements` or `← Back to dashboard` per `?from=`) and right-side progress status (`Badge` showing `Step 1 of 5` before creation, or `Saved as Movement #<number>` plus a `Discard` `Button` once created).
2. **Stepper Navigation**: Ordered 5-step progress bar (`<nav aria-label="Movement flow steps">`) covering:
   - `1. Direction & Date` (`basics`)
   - `2. Region & Checkpoint` (`location`)
   - `3. Transport Mode` (`transport`)
   - `4. Documents & Stamp` (`documents`)
   - `5. Details & Review` (`details`)
3. **Active Step Card (`CiriUi`, `elevation="surface0"`)**:
   - Step 1 (`basics`): Direction `RadioGroup` (`arrival` / `departure`), Crossing Date `Input` (`date` or `datetime-local`), and `Include time of crossing` `Checkbox`.
   - Step 2 (`location`): Region `Select` and filtered Border Checkpoint `Select` with inline `+ Add custom checkpoint` toggle.
   - Step 3 (`transport`): Transport Mode `RadioGroup` (`Unspecified` + `TransportMode` options).
   - Step 4 (`documents`): Docs on Border Control `Checkbox` list, Proof of Crossing `Select`, and Stamp Page `Input`.
   - Step 5 (`details`): Read-only Saved Summary with per-section `Edit` buttons plus editable `Display Name` (with `Auto` reset), `Movement #`, and `Additional Statuses`.
4. **Discard Confirmation `Dialog`**: Confirms permanent deletion of a partially saved movement draft when `Discard` / `Discard movement` is triggered.

## Actions

| Action         | Trigger                                        | Target / Process                                                                                                                              | Success Behavior                                                                                     | Error Behavior                                              |
| :------------- | :--------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- |
| Save Step 1    | Submit Step 1 (`Save & continue`)              | [Create](../../domain/processes/create-cross-border-movement.md) or [Update](../../domain/processes/update-cross-border-movement.md) Movement | Stores returned movement, updates URL via `router.replace` with `?id=<uuid>&step=location`, advances | Render `Callout` (`variant="danger"`, `role="alert"`)       |
| Save Steps 2–4 | Submit Steps 2–4 (`Save & continue`)           | [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md)                                                        | Updates saved movement state, shows status `Callout`, updates URL via `router.replace`, advances     | Render `Callout` (`variant="danger"`, `role="alert"`)       |
| Save Step 5    | Submit Step 5 (`Save & finish`)                | [Update Cross Border Movement](../../domain/processes/update-cross-border-movement.md)                                                        | Navigates to `returnHref` (`/movements` or `/dashboard`) and calls `router.refresh()`                | Render `Callout` (`variant="danger"`, `role="alert"`)       |
| Jump to step   | Click unlocked step button or `Edit` summary   | Client step switch + `router.replace`                                                                                                         | Opens target step with saved values                                                                  | N/A                                                         |
| Done for now   | Click `Done for now` on Steps 2–4              | `returnHref` (`/movements` or `/dashboard`)                                                                                                   | Navigates away keeping persisted movement draft in database                                          | N/A                                                         |
| Discard draft  | Click `Discard` / `Discard movement` & confirm | [Delete Cross Border Movement](../../domain/processes/delete-cross-border-movement.md)                                                        | Closes dialog, navigates to `returnHref`, calls `router.refresh()`                                   | Render `Callout` (`variant="danger"`) inside confirm dialog |

## UI States

| State                    | Condition                                                               | Behavior                                                                                                                                  |
| :----------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| Loading                  | `isSubmitting` or `isDiscarding`                                        | Disable step navigation buttons, footer buttons, and submit button with active label (`Saving…`)                                          |
| Empty                    | User has 0 saved documents on Step 4                                    | Show helper message in `Docs on Border Control` linking to `/account?tab=documents`                                                       |
| Error                    | Server Action returns `{ ok: false }` or missing custom checkpoint name | Render `Callout` (`variant="danger"`, `role="alert"`) above active step card (or inside discard modal)                                    |
| Unauthorized / Not Found | `!session` or unknown/unowned `?id=<uuid>`                              | Missing session renders `AccessDeniedCard`; unknown `?id` renders inline `Not Found` card with links to `/movements/new` and `/movements` |

## Invariants

- MUST: Keep Steps 2–5 disabled until Step 1 creates the movement and obtains a persisted `id`.
- MUST: Exclude `initialMovement` when computing heuristic `MovementDefaults` for a resumed `?id=<uuid>` draft so the draft does not influence its own defaults.
- MUST: Sync `?id=<uuid>&step=<step>` via `router.replace` (not `router.push`) and switch Step 1 from `createCrossBorderMovement` to `updateCrossBorderMovement` once `savedMovement` exists.
- MUST: Restrict `?from=` return targets strictly to `/dashboard` or `/movements`.
- NEVER: Expose another user's movement when resuming via `?id=<uuid>`.

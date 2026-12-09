# Page: Dashboard

Authenticated main overview displaying current location status, crossing metrics, recent movements, and a quick add-movement action.

## Route Contract

- **Path**: `/dashboard`
- **Source**: `src/app/dashboard/page.tsx` (Server Component gate + data loader) + `src/app/dashboard/dashboard-client.tsx` (`'use client'`)
- **Layout**: [Root](../layouts/root.md)
- **Access**: Authenticated (`auth.api.getSession`)
- **Params**: None
- **Search Params**: None

## Domain Links

- **Reads**: [CrossBorderMovement](../../domain/entities/cross-border-movement.md), [Region](../../domain/entities/region.md), [BorderCheckpoint](../../domain/entities/border-checkpoint.md), [Document](../../domain/entities/document.md)
- **Triggers**: [Create Cross Border Movement](../../domain/processes/create-cross-border-movement.md), [Create Border Checkpoint](../../domain/processes/create-border-checkpoint.md)

## Composition (Regions)

1. **Header Bar**: Personalized greeting (`session.user.name`) and primary "+ Add movement" `Button` (opens `MovementFormDialog`).
2. **Current Status Card (`CiriUi`)**: Derived from the latest non-canceled movement via `computeDashboardSummary`:
   - If latest is `arrival`: displays current region flag + name, arrival date, checkpoint (if any), and days elapsed in region.
   - If latest is `departure`: displays departed region flag + name and departure date ("In transit / departed").
   - If no active movements: displays empty onboarding prompt.
3. **Summary Metrics Grid**: 4 stat cards (`CiriUi`, `elevation="surface1"`): Active Crossings, Regions Visited, Crossings This Year, Saved Documents.
4. **Recent Movements Card (`CiriUi`)**: Latest 5 movements (showing `#number`, `name`, direction `Badge`, region, checkpoint, date, transport mode `Badge`, canceled `Badge` if applicable) + "View all movements" link to `/movements` and "Manage account & docs" link to `/account`.

## Actions

| Action               | Trigger                       | Target / Process                                                                       | Success Behavior                                        | Error Behavior                                       |
| :------------------- | :---------------------------- | :------------------------------------------------------------------------------------- | :------------------------------------------------------ | :--------------------------------------------------- |
| Open quick add modal | Click "+ Add movement"        | Opens `MovementFormDialog` prefilled with server heuristics                            | Dialog opens                                            | N/A                                                  |
| Create movement      | Submit `MovementFormDialog`   | [Create Cross Border Movement](../../domain/processes/create-cross-border-movement.md) | Close dialog, show status `Callout`, `router.refresh()` | Display `Callout` (`variant="danger"`) inside dialog |
| View all movements   | Click "View all movements"    | `/movements` ([Movements](./movements.md))                                             | Client navigation                                       | N/A                                                  |
| Manage account       | Click "Manage account & docs" | `/account` ([Account](./account.md))                                                   | Client navigation                                       | N/A                                                  |

## UI States

| State                    | Condition                                  | Behavior                                                                                                                                 |
| :----------------------- | :----------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| Loading                  | `isSubmitting` inside `MovementFormDialog` | Disable submit button while Server Action executes                                                                                       |
| Empty                    | User has 0 movements                       | Show onboarding message in Status Card and Recent Movements with "+ Log your first movement" CTA                                         |
| Error                    | Server Action returns `{ ok: false }`      | Render `Callout` (`variant="danger"`) inside dialog or page banner                                                                       |
| Unauthorized / Not Found | `!session` in `page.tsx`                   | Render `AccessDeniedCard` with `role="alert"`, direct "Sign in with Passkey" / "Create Passkey Account" buttons, and "Back to home" link |

## Invariants

- MUST: Exclude movements with `'canceled'` in `additionalStatus` when computing current location, days in region, active crossings count, and unique regions visited.
- NEVER: Query or render `DashboardClient` when `auth.api.getSession` returns `null`.

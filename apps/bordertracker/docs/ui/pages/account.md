# Page: Account

Authenticated account workspace organized into tabs for profile & passkeys, border checkpoints (custom + predefined), and travel documents.

## Route Contract

- **Path**: `/account`
- **Source**: `src/app/account/page.tsx` (Server Component gate + data loader) + `src/app/account/account-client.tsx` (`'use client'`)
- **Layout**: [Root](../layouts/root.md)
- **Access**: Authenticated (`auth.api.getSession`)
- **Params**: None
- **Search Params**: `?tab=profile|checkpoints|documents` (optional, default `profile`)

## Domain Links

- **Reads**: Better Auth `session.user` & passkeys (`authClient.useListPasskeys()`), [BorderCheckpoint](../../domain/entities/border-checkpoint.md), [Region](../../domain/entities/region.md), [Document](../../domain/entities/document.md)
- **Triggers**: Better Auth user & passkey endpoints, [Create Border Checkpoint](../../domain/processes/create-border-checkpoint.md), [Update Border Checkpoint](../../domain/processes/update-border-checkpoint.md), [Delete Border Checkpoint](../../domain/processes/delete-border-checkpoint.md), [Create Document](../../domain/processes/create-document.md), [Update Document](../../domain/processes/update-document.md), [Delete Document](../../domain/processes/delete-document.md)

## Composition (Regions)

1. **Account Header (`CiriUi`)**: Displays `savedAccountName`, passkey auth badge, and "Sign out" `Button`.
2. **Tabs Navigation (`Tabs`, `TabsList`, `Tab`, `TabsPanel`)**:
   - **Tab 1 (`profile` — Profile & Passkeys)**:
     - Account Label form (`Field`, `Input`, "Save Label" `Button`).
     - Registered Passkeys section with "Add Backup Passkey" `Button`, passkey list with `Badge` (`synced` / `device-bound`), inline Rename form, and Delete button (disabled on last passkey).
   - **Tab 2 (`checkpoints` — Checkpoints)**:
     - Custom Checkpoint creator (`Field`, `Input` name + `Select` region + "Add Checkpoint" `Button`).
     - User's Custom Checkpoints list with inline Rename, Region `Badge`, and Delete `Button`.
     - Predefined Checkpoints reference section with Region filter `Select` and read-only list badged `Predefined`.
   - **Tab 3 (`documents` — Documents)**:
     - Header with "+ Add document" `Button` opening Document `Dialog`.
     - Documents list showing `name`, `number`, issuing `Region`, issue/expiry dates, parent `mainDocumentId` + `mainDocumentPage` `Badge`, Edit `Button`, and Delete `Button` (with confirmation `Dialog`).

## Actions

| Action                           | Trigger                               | Target / Process                         | Success Behavior                                        | Error Behavior                                                 |
| :------------------------------- | :------------------------------------ | :--------------------------------------- | :------------------------------------------------------ | :------------------------------------------------------------- |
| Switch tab                       | Click tab in `TabsList`               | URL `router.replace('/account?tab=...')` | Switch active `TabsPanel`                               | N/A                                                            |
| Rename account                   | Submit Account Label form             | `authClient.updateUser({ name })`        | Update label, show status `Callout`, `router.refresh()` | Show `Callout` (`variant="danger"`)                            |
| Add / Rename / Delete passkey    | Passkey actions in `profile` tab      | Better Auth passkey endpoints            | Show status `Callout`, `refetch()`                      | Block last passkey delete; show `Callout` (`variant="danger"`) |
| Add / Rename / Delete checkpoint | Checkpoint forms in `checkpoints` tab | Checkpoint Server Actions                | Show status `Callout`, `router.refresh()`               | Show `Callout` (`variant="danger"`)                            |
| Create / Edit / Delete document  | Document `Dialog` & Delete confirm    | Document Server Actions                  | Close dialog, show status `Callout`, `router.refresh()` | Show `Callout` (`variant="danger"`)                            |
| Sign out                         | Click "Sign out"                      | `authClient.signOut()`                   | `router.push('/')` + `router.refresh()`                 | Clear `isBusy` in `finally`                                    |

## UI States

| State                    | Condition                           | Behavior                                                                           |
| :----------------------- | :---------------------------------- | :--------------------------------------------------------------------------------- |
| Loading                  | `isLoadingPasskeys` or `isBusy`     | Show loading message for passkeys; disable mutation controls during active request |
| Empty                    | 0 custom checkpoints or 0 documents | Show tab-specific empty message with clear guidance / primary CTA                  |
| Error                    | Auth call or Server Action fails    | Render `Callout` (`variant="danger"`)                                              |
| Unauthorized / Not Found | `!session` in `page.tsx`            | Render `AccessDeniedCard` with `role="alert"` and direct passkey auth buttons      |

## Invariants

- MUST: Prevent deleting the user's last remaining passkey (`passkeys.length <= 1`).
- MUST: Keep "Save Label" disabled when the input is blank or unchanged from `savedAccountName`.
- NEVER: Show Edit or Delete controls on predefined checkpoints (`userId === null`).

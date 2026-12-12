# Navigation & Access Rules

## Global Navigation

| Item                  | Route / Trigger             | Visible When    | Notes                                                                            |
| :-------------------- | :-------------------------- | :-------------- | :------------------------------------------------------------------------------- |
| BorderTracker (Brand) | `/`                         | Always          | Links to [Home](./pages/home.md)                                                 |
| Movements             | `/movements`                | Authenticated   | Cross-border movements timeline ([Movements](./pages/movements.md))              |
| Account               | `/account`                  | Authenticated   | Profile, passkeys, checkpoints, documents ([Account](./pages/account.md))        |
| + Add movement        | `/movements/new`            | Authenticated   | Primary toolbar action button linking to [New Movement](./pages/new-movement.md) |
| Account Label         | `/account`                  | Authenticated   | Displays `session.user.name` linking to `/account`                               |
| Sign in               | Opens Passkey Auth `Dialog` | Unauthenticated | Renders "Sign in with Passkey" and "Create Passkey Account" in modal             |

## Auth Guards & Redirects

| Scope / Route    | Unauthenticated Behavior                                                                                                 | Authenticated Behavior                                                                        |
| :--------------- | :----------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `/`              | Render Welcome page with inline "Sign in with Passkey" and "Create Passkey Account" actions                              | Render Welcome page with personalized greeting and links to `/movements` and `/movements/new` |
| `/movements`     | Render inline `AccessDeniedCard` (`role="alert"`) with direct passkey auth actions and "Back to home" link (no redirect) | Render `MovementsClient` with server-fetched movements, regions, checkpoints, and documents   |
| `/movements/new` | Render inline `AccessDeniedCard` (`role="alert"`) with direct passkey auth actions and "Back to home" link (no redirect) | Render `NewMovementFlowClient` with heuristic defaults or resumed movement draft              |
| `/account`       | Render inline `AccessDeniedCard` (`role="alert"`) with direct passkey auth actions and "Back to home" link (no redirect) | Render `AccountClient` with server-fetched profile, passkeys, checkpoints, and documents      |

## Deep Links & Search Params

- `/movements?q=<text>&type=arrival|departure&region=<uuid>&way=<mode>&canceled=1` — initializes movement timeline filters from URL search params.
- `/movements/new?id=<uuid>&step=basics|location|transport|documents|details` — resumes a saved movement at a specific flow step.
- `/account?tab=profile|checkpoints|documents` — selects the active tab in `AccountClient` (default `profile`).

## Invariants

- MUST: Validate session on the server (`auth.api.getSession`) before querying or rendering any user-owned domain records.
- MUST: Call `router.refresh()` after every auth state mutation (passkey sign-in, passkey account creation, sign-out) so Server Components (`RootLayout`, `/`, `/movements`, `/movements/new`, `/account`) reflect the updated session.
- NEVER: Redirect unauthenticated visitors away from `/movements`, `/movements/new`, or `/account` to a dedicated `/sign-in` route; render `AccessDeniedCard` inline so signing in unlocks the current page in place.
- NEVER: Expose passkey management, movements, checkpoints, or documents data when `session` is `null`.

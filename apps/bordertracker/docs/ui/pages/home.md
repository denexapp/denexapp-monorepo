# Page: Home

Public welcome page introducing BorderTracker with direct passkey authentication for guests and quick navigation for signed-in users.

## Route Contract

- **Path**: `/`
- **Source**: `src/app/page.tsx`
- **Layout**: [Root](../layouts/root.md)
- **Access**: Public
- **Params**: None
- **Search Params**: None

## Domain Links

- **Reads**: Optional `session.user` (via `auth.api.getSession`)
- **Triggers**: Better Auth passkey endpoints (`/api/auth/[...all]` via `authClient`)

## Composition (Regions)

1. **Welcome Hero Card (`CiriUi`, `elevation="surface0"`)**:
   - Title ("BorderTracker") and overview of border crossing tracking, smart heuristics, custom checkpoints, and travel documents.
   - Feature summary list using `@denexapp/ciri-ui` `Badge` indicators.
   - **When Unauthenticated**: Renders `PasskeyAuthActions` ("Sign in with Passkey" primary button + "Create Passkey Account" secondary button + inline error `Callout`).
   - **When Authenticated**: Renders greeting for `session.user.name` with "View Movements" (`/movements`) and "+ Add movement" (`/movements/new`) buttons.

## Actions

| Action         | Trigger                        | Target / Process                                                                                          | Success Behavior                                 | Error Behavior                        |
| :------------- | :----------------------------- | :-------------------------------------------------------------------------------------------------------- | :----------------------------------------------- | :------------------------------------ |
| Sign in        | Click "Sign in with Passkey"   | `authClient.signIn.passkey()`                                                                             | `router.push('/movements')` + `router.refresh()` | Render `Callout` (`variant="danger"`) |
| Create account | Click "Create Passkey Account" | Open display-name `Dialog`, then submit `authClient.passkey.addPasskey({ createSession: true, context })` | `router.push('/movements')` + `router.refresh()` | Render `Callout` (`variant="danger"`) |
| View movements | Click "View Movements"         | `/movements` ([Movements](./movements.md))                                                                | Client navigation                                | N/A                                   |
| Add movement   | Click "+ Add movement"         | `/movements/new` ([New Movement](./new-movement.md))                                                      | Client navigation                                | N/A                                   |

## UI States

| State                    | Condition                                         | Behavior                                                                                                   |
| :----------------------- | :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------- |
| Loading                  | `pendingAction !== null` during WebAuthn ceremony | Disable both passkey buttons and show active progress label ("Waiting for passkey…" / "Creating passkey…") |
| Empty                    | N/A                                               | Static welcome content                                                                                     |
| Error                    | `errorMessage !== null`                           | Render `Callout` (`variant="danger"`) above auth buttons; cleared on next attempt                          |
| Unauthorized / Not Found | N/A                                               | Public route; adapts hero CTA based on session                                                             |

## Invariants

- MUST: Remain publicly accessible without requiring an active session.
- NEVER: Require email or password fields for authentication; account creation only prompts for a preferred display name pre-filled with a random alias.

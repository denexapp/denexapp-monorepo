# Flow: Authenticate with Passkey

End-to-end passkey-only authentication journey from the Welcome page, the persistent header modal, or an inline Access Denied card.

## Entry Points

- [Home](../pages/home.md) -> clicks "Sign in with Passkey" or "Create Passkey Account"
- [Root](../layouts/root.md) (`SiteHeader`) -> clicks "Sign in" to open Passkey Auth `Dialog`
- [Movements](../pages/movements.md), [New Movement](../pages/new-movement.md), or [Account](../pages/account.md) when unauthenticated -> clicks passkey buttons inside `AccessDeniedCard`

## Steps

1. **Choose Sign-In or Create Account**:
   - **Sign in**: User clicks "Sign in with Passkey" to immediately start `authClient.signIn.passkey()`.
   - **Create account**: User clicks "Create Passkey Account" to open the "How should we refer to you?" display-name prompt (a `Dialog` when triggered from [Home](../pages/home.md) or `AccessDeniedCard`, or an in-place step inside the `SiteHeader` auth `Dialog`).
2. **Choose Display Name (Sign-Up Only)**:
   - The display-name `Input` is pre-filled with a random `Adjective + Noun` alias from `FUNNY_USERNAMES` (`src/lib/funny-names.ts`, e.g. `Aspiring Nomad`).
   - Users can type any custom name (up to `MAX_DISPLAY_NAME_LENGTH` characters) or click the "Random" button (`pickRandomFunnyName`) to cycle to another funny name.
   - Submitting calls `authClient.passkey.addPasskey({ createSession: true, context })` with the sanitized display name (`sanitizeDisplayName`), which `registration.resolveUser` in `src/lib/auth.ts` passes to WebAuthn (`name` and `displayName`) and `afterVerification` saves as the created `user.name`.
3. **WebAuthn Verification**: Browser completes the WebAuthn prompt and Better Auth sets the session cookie.
4. **Post-Auth Navigation**:
   - From [Home](../pages/home.md) (or header `Dialog` while on `/`): navigate via `router.push('/movements')` + `router.refresh()`.
   - From `AccessDeniedCard` (or header `Dialog` while on `/movements`, `/movements/new`, `/account`): close modal if open and call `router.refresh()` so the guarded Server Component unlocks the current route in place.

## State & Navigation Rules

- **State handoff**: Session is persisted in HTTP-only cookies by Better Auth and verified server-side on every request via `auth.api.getSession`.
- **Cancel / Failure**: Canceling the browser WebAuthn prompt or encountering an error displays a `Callout` (`variant="danger"`) without losing current page URL (and keeps the display-name prompt open during sign-up so the user can edit or retry).

## Invariants

- MUST: Disable both passkey buttons while any WebAuthn ceremony is pending.
- MUST: Disable the "Create Passkey" submit button when the sanitized display name is empty.
- MUST: Prevent dismissing the display-name popup while a passkey registration ceremony is pending.
- NEVER: Redirect to a separate `/sign-in` route; authentication happens inline or in the header `Dialog`.

# Flow: Authenticate with Passkey

End-to-end passkey-only authentication journey from the Welcome page, the persistent header modal, or an inline Access Denied card.

## Entry Points

- [Home](../pages/home.md) -> clicks "Sign in with Passkey" or "Create Passkey Account"
- [Root](../layouts/root.md) (`SiteHeader`) -> clicks "Sign in" to open Passkey Auth `Dialog`
- [Dashboard](../pages/dashboard.md), [Movements](../pages/movements.md), or [Account](../pages/account.md) when unauthenticated -> clicks passkey buttons inside `AccessDeniedCard`

## Steps

1. **Initiate Ceremony**: User clicks "Sign in with Passkey" (`authClient.signIn.passkey()`) or "Create Passkey Account" (`authClient.passkey.addPasskey({ createSession: true })`).
2. **WebAuthn Verification**: Browser completes the WebAuthn prompt and Better Auth sets the session cookie.
3. **Post-Auth Navigation**:
   - From [Home](../pages/home.md) (or header `Dialog` while on `/`): navigate via `router.push('/dashboard')` + `router.refresh()`.
   - From `AccessDeniedCard` (or header `Dialog` while on `/dashboard`, `/movements`, `/account`): close modal if open and call `router.refresh()` so the guarded Server Component unlocks the current route in place.

## State & Navigation Rules

- **State handoff**: Session is persisted in HTTP-only cookies by Better Auth and verified server-side on every request via `auth.api.getSession`.
- **Cancel / Failure**: Canceling the browser WebAuthn prompt or encountering an error displays a `Callout` (`variant="danger"`) without losing current page URL.

## Invariants

- MUST: Disable both passkey buttons while any WebAuthn ceremony is pending.
- NEVER: Redirect to a separate `/sign-in` route; authentication happens inline or in the header `Dialog`.

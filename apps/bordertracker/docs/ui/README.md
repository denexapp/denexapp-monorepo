# UI & App Structure Documentation

> Entry point for agents and developers. Read only the files relevant to your task.

## Route Map

| Route            | Layout                    | Access        | Spec                                    | Summary                                                                                                     |
| :--------------- | :------------------------ | :------------ | :-------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `/`              | [Root](./layouts/root.md) | Public        | [Home](./pages/home.md)                 | Welcome page with direct passkey sign-in/creation for guests and quick links for signed-in users            |
| `/dashboard`     | [Root](./layouts/root.md) | Authenticated | [Dashboard](./pages/dashboard.md)       | Main travel overview: current region, stay metrics, recent movements, and link to add a movement            |
| `/movements`     | [Root](./layouts/root.md) | Authenticated | [Movements](./pages/movements.md)       | Cross-border movements timeline with filters, edit modal, cancel toggle, delete, and link to add a movement |
| `/movements/new` | [Root](./layouts/root.md) | Authenticated | [New Movement](./pages/new-movement.md) | 5-step movement creation wizard that persists progress to the database on every step                        |
| `/account`       | [Root](./layouts/root.md) | Authenticated | [Account](./pages/account.md)           | Tabbed account workspace: profile & passkeys, custom/predefined checkpoints, and travel documents           |

## Layouts

- [Root](./layouts/root.md) — global HTML shell, Geist fonts, `@denexapp/ciri-ui` `ThemeProvider`, and persistent `SiteHeader`.

## Flows

- [Authenticate with Passkey](./flows/authenticate-with-passkey.md) — passkey sign-in and account creation from `/`, header modal, or inline access-denied cards.
- [Log Cross Border Movement](./flows/log-cross-border-movement.md) — 5-step `/movements/new` wizard with heuristic defaults, per-step database saves, inline checkpoint creation, and document linking.

## Shared

- [Navigation](./navigation.md) — global nav items, auth guards, deep links, and session refresh invariants.

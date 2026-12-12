# Layout: Root

Global root shell providing fonts, base styles, the `@denexapp/ciri-ui` theme context, and a persistent top navigation bar (`SiteHeader`) across all routes.

## Scope

- **Source**: `src/app/layout.tsx`
- **Wraps**: All routes (`/*`)

## Regions & Slots

| Region                    | Purpose                                                  | Notes                                                                                                                                                                                                      |
| :------------------------ | :------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document (`html`, `body`) | Language (`en`), Geist font CSS variables, global styles | Imports `./globals.css`                                                                                                                                                                                    |
| Header (`SiteHeader`)     | Persistent top navigation bar across all routes          | Brand link (`/`), authenticated route links (`/movements`, `/account`), `+ Add movement` primary button (`/movements/new`), and user label (`/account`), or "Sign in" button opening Passkey Auth `Dialog` |
| Main (`children`)         | Active route content                                     | Wrapped inside `ThemeProvider` below `SiteHeader`                                                                                                                                                          |

## Shared Providers & Data

- `ThemeProvider` (`@denexapp/ciri-ui`) — configured with `mode="light"` and `density="default"`.
- Fonts — `Geist` (`--font-geist-sans`) and `Geist_Mono` (`--font-geist-mono`) via `next/font/google`.
- Session (`auth.api.getSession`) — fetched on the server in `RootLayout` to hydrate `SiteHeader` without blocking public routes.

## Responsive Behavior

- Desktop & mobile: `SiteHeader` stays sticky at the top and wraps nav items gracefully on narrow viewports.
- Main container: standard document flow; individual pages control their own container alignment and width.

## Invariants

- MUST: Wrap all rendered routes in `ThemeProvider` so `@denexapp/ciri-ui` tokens resolve consistently.
- MUST: Render `SiteHeader` on all routes (`/` included) reflecting the current server session state.
- NEVER: Perform route-level redirects or block `/` inside `RootLayout`.

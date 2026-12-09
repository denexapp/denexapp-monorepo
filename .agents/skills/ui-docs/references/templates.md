# UI Documentation Templates

Copy and adapt these templates when creating files under `docs/ui/`.

---

## 1. Router (`README.md`)

```markdown
# UI & App Structure Documentation

> Entry point for agents and developers. Read only the files relevant to your task.

## Route Map

| Route        | Layout                    | Access        | Spec                              | Summary                        |
| :----------- | :------------------------ | :------------ | :-------------------------------- | :----------------------------- |
| `/`          | [Root](./layouts/root.md) | Public        | [Home](./pages/home.md)           | One-line summary of the screen |
| `/dashboard` | [Root](./layouts/root.md) | Authenticated | [Dashboard](./pages/dashboard.md) | One-line summary of the screen |

## Layouts

- [Root](./layouts/root.md) — one-line summary of shell scope and providers.

## Flows

- [Verb Noun](./flows/verb-noun.md) — one-line summary of multi-page journey.

## Shared

- [Navigation](./navigation.md) — global nav structure, auth guards, redirects, and deep links.
```

---

## 2. Navigation (`navigation.md`)

```markdown
# Navigation & Access Rules

## Global Navigation

| Item      | Route        | Visible When  | Notes          |
| :-------- | :----------- | :------------ | :------------- |
| Home      | `/`          | Always        | Entry point    |
| Dashboard | `/dashboard` | Authenticated | Main workspace |

## Auth Guards & Redirects

| Scope / Route  | Unauthenticated Behavior                       | Authenticated Behavior                        |
| :------------- | :--------------------------------------------- | :-------------------------------------------- |
| `/`            | Render normally                                | Render normally                               |
| `/sign-in`     | Render normally                                | Redirect to `/dashboard` (or render normally) |
| `/dashboard/*` | Render access denied or redirect to `/sign-in` | Render normally                               |

## Invariants

- MUST: State mandatory navigation, redirect, or deep-linking rules.
- NEVER: State forbidden transitions or broken states.
```

---

## 3. Layout (`layouts/<layout>.md`)

```markdown
# Layout: LayoutName

One-sentence description of what this layout shell provides.

## Scope

- **Source**: `src/app/layout.tsx`
- **Wraps**: All routes (`/*`) | Route group `(app)/*`

## Regions & Slots

| Region            | Purpose             | Notes                                          |
| :---------------- | :------------------ | :--------------------------------------------- |
| Header            | Top navigation bar  | Persistent across child routes                 |
| Main (`children`) | Active page content | Scrolls independently / standard document flow |

## Shared Providers & Data

- `ThemeProvider` — theme mode and density context.
- Session / current user — fetched on server or hydrated via provider.

## Responsive Behavior

- Desktop (`>= md`): describe structural layout (e.g., persistent sidebar).
- Mobile (`< md`): describe structural adaptation (e.g., drawer or bottom nav).

## Invariants

- MUST: State mandatory layout-level rules.
- NEVER: State forbidden layout behavior.
```

---

## 4. Page (`pages/<page>.md`)

```markdown
# Page: PageName

One-sentence description of the screen's purpose.

## Route Contract

- **Path**: `/example/[id]`
- **Source**: `src/app/example/[id]/page.tsx`
- **Layout**: [Root](../layouts/root.md)
- **Access**: Public | Authenticated | Role `...`
- **Params**: `id` (UUID)
- **Search Params**: `?tab=overview|history` (optional, default `overview`)

## Domain Links

- **Reads**: [EntityName](../../domain/entities/entity-name.md)
- **Triggers**: [Verb Noun](../../domain/processes/verb-noun.md)

## Composition (Regions)

1. **Header**: Displays entity title and primary actions (`Button`).
2. **Main Content**: Displays fields/list using `@denexapp/ciri-ui` components.

## Actions

| Action       | Trigger     | Target / Process                                         | Success Behavior                        | Error Behavior                   |
| :----------- | :---------- | :------------------------------------------------------- | :-------------------------------------- | :------------------------------- |
| Save changes | Submit form | [Update Entity](../../domain/processes/update-entity.md) | Show status message, `router.refresh()` | Show inline `role="alert"` error |

## UI States

| State                    | Condition                         | Behavior                                            |
| :----------------------- | :-------------------------------- | :-------------------------------------------------- |
| Loading                  | Initial fetch or pending mutation | Disable action controls; show loading text/skeleton |
| Empty                    | Collection has 0 items            | Render empty-state message and primary CTA          |
| Error                    | Fetch or mutation fails           | Render `role="alert"` error callout                 |
| Unauthorized / Not Found | Missing session or unknown `id`   | Render access-denied / 404 state with recovery link |

## Invariants

- MUST: State mandatory screen-level UX or data rules.
- NEVER: State forbidden UI states or actions.
```

---

## 5. Flow (`flows/<verb-noun>.md`)

```markdown
# Flow: Verb Noun

One-sentence description of the end-to-end user goal across multiple screens.

## Entry Points

- [PageA](../pages/page-a.md) -> clicks "Start ..."

## Steps

1. **[PageA](../pages/page-a.md)**: User provides X and submits.
2. **[PageB](../pages/page-b.md)**: System validates via [Process](../../domain/processes/verb-noun.md) and transitions to Y.
3. **[PageC](../pages/page-c.md)**: Confirmation state; user can proceed to Z.

## State & Navigation Rules

- **State handoff**: URL params vs. server session/DB persistence between steps.
- **Back / Cancel**: What happens when the user navigates back or cancels mid-flow.

## Invariants

- MUST: State mandatory cross-page invariants.
- NEVER: State forbidden transitions.
```

---
name: ui-docs
description: >-
  Creates, updates, and maintains agent-friendly Markdown documentation for
  application UI structure: routes, layouts, pages, navigation, and multi-page
  user flows. Use when planning or adding pages, changing layouts or navigation,
  defining screen states and actions, or keeping app structure specs in sync
  with code.
---

# UI & App Structure Documentation Skill

Maintain pure, structured Markdown documentation for routes, layouts, pages,
navigation, and user flows so AI agents can understand and modify the app's UI
structure with minimal context and zero ambiguity.

## Directory Layout & Scaling

- **App-specific UI docs (monorepo):** `apps/<app>/docs/ui/`
- **Single-app UI docs:** `docs/ui/`

### Flat Layout (up to ~15 pages)

```text
docs/ui/
├── README.md                 # Router: route map table + 1-line index of all files
├── navigation.md             # Global nav, auth guards, redirects, breadcrumbs, deep links
├── layouts/                  # 1 file = 1 layout shell (kebab-case)
│   └── <layout>.md
├── pages/                    # 1 file = 1 route/screen (kebab-case)
│   └── <page>.md
└── flows/                    # Optional: multi-page user journeys (verb-noun kebab-case)
    └── <verb-noun>.md
```

### Scaled Layout (15+ pages or multiple route groups)

Group `pages/` into subdirectories by route group or feature area while keeping
a single root `docs/ui/README.md` route map that links to every layout, page,
and flow:

```text
docs/ui/
├── README.md
├── navigation.md
├── layouts/
│   └── <layout>.md
├── pages/
│   ├── <area-a>/
│   │   └── <page>.md
│   └── <area-b>/
│       └── <page>.md
└── flows/
    └── <verb-noun>.md
```

## Core Rules

1. **Structure & Behavior, Not Styling**: Document route contracts, layout
   regions, interactive actions, navigation, and UI states (`loading`, `empty`,
   `error`, `unauthorized`/`not-found`). Do not document CSS values, colors, or
   pixel spacing — those belong in code and the design system.
2. **Pure Markdown as Single Source of Truth**: Use tables and structured lists.
   Do not add Mermaid diagrams or images unless the user explicitly asks for
   them, and never duplicate detailed rules in two formats.
3. **Link to Domain Docs, Never Duplicate Them**: Cross-link entities and
   processes in `../domain/` with relative Markdown links instead of repeating
   field schemas, validation rules, or business invariants.
4. **1:1 Code Identifiers**: Use exact route paths (`/movements/[id]`), query
   param keys (`?tab=`), layout/page file paths (`src/app/...`), and component
   names as they appear (or will appear) in the codebase.
5. **Explicit Invariants & States**: State access, redirect, and UX rules
   unambiguously using `MUST` and `NEVER`. Every page spec must define its
   `loading`, `empty`, `error`, and access-denied/not-found states (mark N/A
   explicitly when a state cannot occur).
6. **Always Route via `README.md`**: Every layout, page, and flow file must be
   listed in `docs/ui/README.md` with a relative link and a single-line summary.
7. **Naming Conventions**:
   - All filenames: lowercase English `kebab-case`.
   - Layouts: shell noun (`root.md`, `app-shell.md`, `auth-shell.md`).
   - Pages: route/screen noun (`home.md`, `sign-in.md`, `movement-detail.md`).
   - Flows: `verb-noun` (`create-trip.md`, `onboard-user.md`).

## Workflow

1. **Locate the UI docs root**: Check whether `apps/<app>/docs/ui/` or
   `docs/ui/` already exists. If initializing for the first time, create
   `README.md`, `navigation.md`, `layouts/`, and `pages/` (add `flows/` when
   needed).
2. **Read existing context first**: Open `docs/ui/README.md` and
   `docs/ui/navigation.md`, then read only the layout, page, flow, and linked
   `docs/domain/` files affected by the change.
3. **Author or update files** using the exact templates in
   [references/templates.md](./references/templates.md):
   - Keep `Route Contract`, `Regions`, `Actions`, `UI States`, and `Invariants`
     concise and factual.
   - Cross-link layouts, target routes, and domain entities/processes with
     relative Markdown links.
4. **Update the router**: Add or update the route map row or index entry in
   `docs/ui/README.md` and any guard/nav rules in `docs/ui/navigation.md`.
5. **Connect to `AGENTS.md` (first-time setup)**: If the target app or repo
   `AGENTS.md` does not yet reference the UI docs router, add a short pointer
   to `docs/ui/README.md` (ask first if modifying a shared root file is out of
   scope).

## Verification

Before finishing, verify:

- Every file in `layouts/`, `pages/`, and `flows/` is linked from `docs/ui/README.md`.
- Every relative Markdown link (including cross-links to `../domain/`) resolves
  to an existing file.
- Every page references an existing layout in `layouts/`.
- Every page defines `loading`, `empty`, `error`, and access/not-found states.
- Every route guard or redirect rule in a page or layout is consistent with
  `navigation.md`.

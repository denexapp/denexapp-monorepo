---
name: domain-docs
description: >-
  Creates, updates, and maintains agent-friendly Markdown domain documentation
  for application entities, relationships, invariants, and business processes.
  Use when designing or planning app entities, documenting data models or
  workflows, refactoring domain logic, or keeping domain specs in sync with code.
---

# Domain Documentation Skill

Maintain pure, structured Markdown documentation for entities, relationships,
invariants, and business processes so AI agents can navigate and reason about
the domain with minimal context and zero ambiguity.

## Directory Layout & Scaling

- **App-specific domain (monorepo):** `apps/<app>/docs/domain/`
- **Shared / single-app domain:** `docs/domain/`

### Flat Layout (up to ~15 entities)

```text
docs/domain/
├── README.md                 # Router: 1-line index of every file
├── glossary.md               # Domain terms, shared enums, error codes
├── entities/                 # 1 file = 1 entity (singular kebab-case)
│   └── <entity>.md
└── processes/                # 1 file = 1 process (verb-noun kebab-case)
    └── <verb-noun>.md
```

### Scaled Layout (15+ entities or multiple bounded contexts)

Split into domain subdirectories that repeat the exact same inner layout, while
keeping a root `docs/domain/README.md` that links to each domain's `README.md`:

```text
docs/domain/
├── README.md
├── glossary.md
├── <context-a>/
│   ├── README.md
│   ├── entities/
│   └── processes/
└── <context-b>/
    ├── README.md
    ├── entities/
    └── processes/
```

## Core Rules

1. **Pure Markdown as Single Source of Truth**: Describe fields, relations,
   state transitions, and process steps in tables and structured lists. Do not
   add Mermaid diagrams or images unless the user explicitly asks for them, and
   never duplicate detailed rules in two formats.
2. **1:1 Code Identifiers**: Use exact entity names, field names, enum values,
   and error codes as they appear (or will appear) in the codebase and database
   schema.
3. **Explicit Constraints & Invariants**: State business rules unambiguously
   using `MUST` and `NEVER`. Always specify relation cardinality and deletion
   behavior (`onDelete: cascade | restrict | set null | soft delete`).
4. **Always Route via `README.md`**: Every entity and process file must be
   listed in its `README.md` with a relative link and a single-line summary.
5. **Naming Conventions**:
   - All filenames: lowercase English `kebab-case`.
   - Entities: singular noun (`order.md`, `border-crossing.md`).
   - Processes: `verb-noun` (`create-order.md`, `sync-inventory.md`).

## Workflow

1. **Locate the domain root**: Check whether `apps/<app>/docs/domain/` or
   `docs/domain/` already exists. If initializing for the first time, create
   `README.md`, `glossary.md`, `entities/`, and `processes/`.
2. **Read existing context first**: Open `README.md` and `glossary.md`, then
   read only the entity and process files affected by the change.
3. **Author or update files** using the exact templates in
   [references/templates.md](./references/templates.md):
   - Keep `Fields`, `Relations`, `State Transitions`, and `Invariants` concise
     and factual.
   - Cross-link related entities and processes with relative Markdown links.
   - Move shared enums, domain terms, and error codes into `glossary.md`.
4. **Update the router**: Add or update the 1-line entry in `README.md` so the
   index stays complete.
5. **Connect to `AGENTS.md` (first-time setup)**: If the target app or repo
   `AGENTS.md` does not yet reference the domain router, add a short pointer to
   `docs/domain/README.md` (ask first if modifying a shared root file is out of
   scope).

## Verification

Before finishing, verify:

- Every file in `entities/` and `processes/` is linked from `README.md`.
- Every relative Markdown link resolves to an existing file.
- Every foreign key in a `Fields` table has a matching entry in `Relations`
  with an explicit `onDelete` behavior.
- Every status transition referenced in an entity points to the process that
  triggers it.

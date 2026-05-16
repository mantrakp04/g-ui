# g-ui

Electron desktop app in a Turborepo monorepo with pnpm workspaces, end-to-end typesafe IPC via tRPC, and a local SQLite database through Drizzle.

## Stack

- **Turborepo** + **pnpm** workspaces
- **Electron** + **electron-vite** (main / preload / renderer)
- **React 19** + **TanStack Router** (file-based, hash history)
- **TanStack Query** + **tRPC** over IPC via `electron-trpc` (transformer: `superjson`)
- **Drizzle ORM** + **better-sqlite3**
- **`@t3-oss/env-core`** + **Zod** for env validation

## Layout

```
.
├── apps/
│   └── desktop/            # Electron app
│       ├── src/main/       # Main process, tRPC router + context
│       ├── src/preload/    # exposes electronTRPC + window.api
│       └── src/renderer/   # React + TanStack Router (file-based)
└── packages/
    ├── db/                 # Drizzle schema, sqlite client, migrations
    ├── env/                # t3-env (main + renderer entries)
    └── types/              # Shared Zod schemas / types
```

## Prerequisites

- Node ≥ 20
- pnpm 11+

## Setup

```sh
pnpm install
cp .env.example .env        # optional — defaults work for dev
```

## Scripts

Run from the repo root unless noted.

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `pnpm dev`           | Start Electron dev (main, preload, renderer HMR)      |
| `pnpm build`         | Build all packages and the desktop bundle (`out/`)    |
| `pnpm typecheck`     | `tsc --noEmit` across every workspace                 |
| `pnpm lint`          | Per-package lint (placeholder)                        |

Per-package scripts of note:

```sh
pnpm --filter @g-ui/db db:generate    # generate a new migration from schema.ts
pnpm --filter @g-ui/db db:migrate     # apply migrations (uses DATABASE_URL or default path)
pnpm --filter @g-ui/db db:studio      # drizzle studio
```

## Environment variables

Defined and validated in `packages/env`:

- **Main process** (`@g-ui/env/main`)
  - `NODE_ENV` — `development` | `production` | `test` (default `development`)
  - `DATABASE_URL` — optional absolute path to the SQLite file. Falls back to `<userData>/g-ui.db` in production or `./.data/g-ui.db` in dev.
- **Renderer** (`@g-ui/env/renderer`)
  - `VITE_APP_NAME` — display name (default `g-ui`)

t3-env throws at module load if any required var is missing or malformed.

## Typesafe IPC (tRPC)

- Define procedures in `apps/desktop/src/main/trpc/router.ts` and sub-routers under `routers/`.
- Context (`createContext`) injects the Drizzle `db` handle.
- The renderer imports **only the `AppRouter` type** from `lib/trpc.ts`; calls become fully inferred:

  ```tsx
  const notes = trpc.notes.list.useQuery()
  const create = trpc.notes.create.useMutation()
  ```

## Database

- SQLite via `better-sqlite3` (WAL + FK enabled).
- Schema lives in `packages/db/src/schema.ts`.
- Migrations folder: `packages/db/drizzle/`.
- Auto-migrate is **off** in app code — run `pnpm --filter @g-ui/db db:migrate` (set `DATABASE_URL` to the file the app uses). For packaged builds, pass an explicit `migrationsFolder` to `createDb` or inline migrations.

## License

Private / unlicensed.

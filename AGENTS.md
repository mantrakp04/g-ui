# Agent guide

Operating notes for AI agents (Claude, Cursor, etc.) working in this repo. Keep this short, accurate, and current — humans read it too.

## Repo at a glance

Turborepo + pnpm monorepo. One Electron app, three shared packages.

```
apps/desktop/   Electron app (electron-vite: main / preload / renderer)
packages/db/    Drizzle ORM + better-sqlite3, schema + migrations
packages/env/   @t3-oss/env-core schemas (main + renderer subpath exports)
packages/types/ Zod schemas + inferred TS types
```

See `README.md` for stack details and user-facing scripts.

## Ground rules

- **pnpm only.** Never run `npm install` or `yarn`. The workspace expects pnpm's `workspace:*` protocol.
- **Don't bypass the env package.** Read environment variables through `@g-ui/env/main` (Node side) or `@g-ui/env/renderer` (Vite side). Add new vars to the relevant schema in `packages/env/src/` and document them in `.env.example` and the README. Direct `process.env.X` / `import.meta.env.X` access defeats validation.
- **Don't introduce a second IPC mechanism.** All renderer↔main communication goes through tRPC procedures. The legacy `window.api` bridge exists for trivial sync info (`platform`) only — extend the tRPC router instead of adding new IPC channels.
- **Workspace packages stay TypeScript-source.** They're consumed via subpath exports pointing at `./src/*.ts` and bundled by Vite. Do not add a build step unless you have a concrete reason — keep `tsc --noEmit` as the only typecheck.

## Where to add things

| You want to…                              | Edit                                                              |
| ----------------------------------------- | ----------------------------------------------------------------- |
| Add a tRPC procedure                      | `apps/desktop/src/main/trpc/routers/*.ts` (or extend `router.ts`) |
| Change DB schema                          | `packages/db/src/schema.ts`, then `pnpm --filter @g-ui/db db:generate` |
| Add a shared type / Zod schema            | `packages/types/src/index.ts`                                     |
| Add an env var                            | `packages/env/src/{main,renderer}.ts` + `.env.example`            |
| Add a renderer route                      | New file in `apps/desktop/src/renderer/src/routes/` (file-based)  |
| Touch Electron lifecycle / BrowserWindow  | `apps/desktop/src/main/index.ts`                                  |

## tRPC conventions

- Server: `initTRPC.context<Context>().create({ transformer: superjson })`. The renderer client must use the **same** transformer.
- Always validate input with Zod (`.input(z.object({...}))`). Throw `TRPCError` for domain errors.
- Use `ctx.db` rather than importing the db module directly in procedures, so tests and alternate contexts stay possible.
- The renderer imports `AppRouter` as a **type only** from `apps/desktop/src/main/trpc/router.ts`. That file is included in `tsconfig.web.json` but never executed in the renderer — keep main-only side effects out of its import graph if you can.

## Build & native deps

- electron-vite bundles main/preload. Workspace packages (`@g-ui/*`) are **excluded** from `externalizeDepsPlugin` so their TS source is inlined.
- Native modules (`better-sqlite3`) must remain external. They're listed as direct deps of `apps/desktop` so the externalize plugin picks them up — keep that in sync if you add another native dep.
- `pnpm-workspace.yaml` has an `allowBuilds:` list that approves post-install scripts (`electron`, `esbuild`, `better-sqlite3`). New native deps usually need adding here.

## Database

- SQLite via `better-sqlite3` with WAL + foreign keys.
- File path resolution (in order): `env.DATABASE_URL` → `<userData>/g-ui.db` → `./.data/g-ui.db`.
- **Auto-migrate is off in app code** because `import.meta.url`-based folder resolution breaks after bundling. Migrations run via `pnpm --filter @g-ui/db db:migrate` (a `tsx` script reading the source folder). If you wire packaged-app migrations, pass an explicit `migrationsFolder` to `createDb` — don't re-enable the default.

## Things to avoid

- Adding `dotenv` calls or reading `.env` files yourself. Electron + Vite handle that; t3-env validates the result.
- Re-enabling the Node sandbox in `BrowserWindow` without adjusting the preload — `electron-trpc/main`'s `exposeElectronTRPC()` and the current preload assume `sandbox: false` + `contextIsolation: true`.
- Reaching into `node_modules` paths from app code.
- Committing the `.data/` directory or any `*.db`/`*.db-*` files.

## Quick verification

After any non-trivial change:

```sh
pnpm turbo run typecheck
pnpm turbo run build
```

For DB schema changes also run:

```sh
pnpm --filter @g-ui/db db:generate
```

…and commit the resulting SQL under `packages/db/drizzle/`.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore

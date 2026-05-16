import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureDatabaseDir, resolveDatabasePath } from './path'
import * as schema from './schema'

export * as schema from './schema'
export type { NoteRow, NewNoteRow } from './schema'

export type DB = ReturnType<typeof drizzle<typeof schema>>

export interface CreateDbOptions {
  /** Defaults to env.DATABASE_URL, then <userDataDir>/g-ui.db, then ./.data/g-ui.db */
  file?: string
  userDataDir?: string
  /**
   * Run migrations on connect. Default: false in app code (run the
   * `db:migrate` script instead); true is intended for the migrate script
   * itself which has reliable filesystem paths to the drizzle folder.
   */
  migrate?: boolean
  /** Override the path to the drizzle migrations folder. */
  migrationsFolder?: string
}

export function createDb(opts: CreateDbOptions = {}): DB {
  const file = ensureDatabaseDir(opts.file ?? resolveDatabasePath(opts.userDataDir))
  const sqlite = new Database(file)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')

  const db = drizzle(sqlite, { schema })

  if (opts.migrate === true) {
    const here = fileURLToPath(new URL('.', import.meta.url))
    const migrationsFolder = opts.migrationsFolder ?? resolve(here, '../drizzle')
    migrate(db, { migrationsFolder })
  }

  return db
}

import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { env } from '@g-ui/env/main'

export function resolveDatabasePath(userDataDir?: string): string {
  const explicit = env.DATABASE_URL
  if (explicit) return explicit

  if (userDataDir) return resolve(userDataDir, 'g-ui.db')
  return resolve(process.cwd(), '.data', 'g-ui.db')
}

export function ensureDatabaseDir(file: string): string {
  mkdirSync(dirname(file), { recursive: true })
  return file
}

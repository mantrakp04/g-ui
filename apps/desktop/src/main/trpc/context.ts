import { app } from 'electron'
import { createDb, type DB } from '@g-ui/db'

let _db: DB | null = null

export function getDb(): DB {
  if (_db) return _db
  _db = createDb({ userDataDir: app.getPath('userData') })
  return _db
}

export interface Context {
  db: DB
}

export async function createContext(): Promise<Context> {
  return { db: getDb() }
}

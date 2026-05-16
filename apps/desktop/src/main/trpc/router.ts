import { z } from 'zod'
import { app } from 'electron'
import { publicProcedure, router } from './trpc'
import { notesRouter } from './routers/notes'

export const appRouter = router({
  ping: publicProcedure.query(() => 'pong' as const),

  greet: publicProcedure
    .input(z.object({ name: z.string().min(1) }))
    .query(({ input }) => ({
      message: `Hello, ${input.name}!`,
      at: new Date()
    })),

  system: publicProcedure.query(() => ({
    platform: process.platform,
    arch: process.arch,
    appVersion: app.getVersion(),
    electron: process.versions.electron,
    node: process.versions.node
  })),

  notes: notesRouter
})

export type AppRouter = typeof appRouter

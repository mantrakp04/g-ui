import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { desc, eq } from 'drizzle-orm'
import { schema } from '@g-ui/db'
import { NewNoteSchema } from '@g-ui/types'
import { publicProcedure, router } from '../trpc'

export const notesRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    ctx.db.select().from(schema.notes).orderBy(desc(schema.notes.updatedAt)).all()
  ),

  byId: publicProcedure.input(z.object({ id: z.number().int() })).query(({ ctx, input }) => {
    const row = ctx.db.select().from(schema.notes).where(eq(schema.notes.id, input.id)).get()
    if (!row) throw new TRPCError({ code: 'NOT_FOUND', message: `Note ${input.id} not found` })
    return row
  }),

  create: publicProcedure.input(NewNoteSchema).mutation(({ ctx, input }) =>
    ctx.db
      .insert(schema.notes)
      .values({ title: input.title, body: input.body ?? '' })
      .returning()
      .get()
  ),

  update: publicProcedure
    .input(z.object({ id: z.number().int(), title: z.string().min(1).optional(), body: z.string().optional() }))
    .mutation(({ ctx, input }) => {
      const { id, ...patch } = input
      return ctx.db
        .update(schema.notes)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(schema.notes.id, id))
        .returning()
        .get()
    }),

  delete: publicProcedure.input(z.object({ id: z.number().int() })).mutation(({ ctx, input }) => {
    ctx.db.delete(schema.notes).where(eq(schema.notes.id, input.id)).run()
    return { ok: true as const }
  })
})

import { z } from 'zod'

export const NoteSchema = z.object({
  id: z.number().int(),
  title: z.string().min(1).max(200),
  body: z.string().default(''),
  createdAt: z.date(),
  updatedAt: z.date()
})
export type Note = z.infer<typeof NoteSchema>

export const NewNoteSchema = NoteSchema.pick({ title: true, body: true }).partial({ body: true })
export type NewNote = z.infer<typeof NewNoteSchema>

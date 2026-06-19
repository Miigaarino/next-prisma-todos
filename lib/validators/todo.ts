import { z } from 'zod'

export const createTodoSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  isCompleted: z.boolean().optional(),
  // Tag names; missing tags are created on the fly.
  tags: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
})

// Every field optional, but reject an empty body so PATCH always does something.
export const updateTodoSchema = createTodoSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' },
)

export const listTodosQuerySchema = z.object({
  isCompleted: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  tag: z.string().trim().min(1).optional(),
  search: z.string().trim().min(1).optional(),
})

export type CreateTodoInput = z.infer<typeof createTodoSchema>
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>

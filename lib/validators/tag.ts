import { z } from 'zod'

export const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex code like #6b7280')
    .optional(),
})

export const updateTagSchema = createTagSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided' },
)

export type CreateTagInput = z.infer<typeof createTagSchema>
export type UpdateTagInput = z.infer<typeof updateTagSchema>

import { Prisma } from '@/generated/client'
import type { CreateTodoInput, UpdateTodoInput } from '@/lib/validators/todo'

// What every todo response includes.
export const todoInclude = {
  tags: { select: { id: true, name: true, color: true } },
} satisfies Prisma.TodoInclude

// Map tag names to a connectOrCreate clause (creates missing tags).
function tagConnectOrCreate(names: string[]) {
  return names.map((name) => ({ where: { name }, create: { name } }))
}

export function buildCreateData(input: CreateTodoInput): Prisma.TodoCreateInput {
  const { tags, ...rest } = input
  return {
    ...rest,
    ...(tags ? { tags: { connectOrCreate: tagConnectOrCreate(tags) } } : {}),
  }
}

export function buildUpdateData(input: UpdateTodoInput): Prisma.TodoUpdateInput {
  const { tags, ...rest } = input
  return {
    ...rest,
    // Replace the tag set: clear, then connectOrCreate by name.
    ...(tags ? { tags: { set: [], connectOrCreate: tagConnectOrCreate(tags) } } : {}),
  }
}

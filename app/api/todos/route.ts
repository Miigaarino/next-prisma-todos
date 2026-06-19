import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildCreateData, todoInclude } from "@/lib/todos";
import { handleError } from "@/lib/db-error";
import { createTodoSchema, listTodosQuerySchema } from "@/lib/validators/todo";
import { Prisma } from "@/generated/client";
import { DELAY, wait } from "@/lib/utils";

// GET /api/todos — list todos with optional filters.
export async function GET(req: NextRequest) {
  const parsed = listTodosQuerySchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }

  const { isCompleted, tag, search } = parsed.data;

  const where: Prisma.TodoWhereInput = {
    ...(isCompleted !== undefined ? { isCompleted } : {}),
    ...(tag ? { tags: { some: { name: tag } } } : {}),
    ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
  };

  await wait(DELAY);
  const todos = await prisma.todo.findMany({
    where,
    include: todoInclude,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ todos });
}

// POST /api/todos — create a todo.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createTodoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }

  try {
    await wait(DELAY);
    const todo = await prisma.todo.create({
      data: buildCreateData(parsed.data),
      include: todoInclude,
    });
    return NextResponse.json({ todo }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

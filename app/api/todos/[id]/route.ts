import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildUpdateData, todoInclude } from "@/lib/todos";
import { handleError } from "@/lib/db-error";
import { updateTodoSchema } from "@/lib/validators/todo";
import { DELAY, wait } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/todos/:id — fetch a single todo with its tags.
export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  await wait(DELAY);
  const todo = await prisma.todo.findUnique({
    where: { id },
    include: todoInclude,
  });

  if (!todo) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }
  return NextResponse.json({ todo });
}

// PATCH /api/todos/:id — partial update.
export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateTodoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }

  await wait(DELAY);
  try {
    const todo = await prisma.todo.update({
      where: { id },
      data: buildUpdateData(parsed.data),
      include: todoInclude,
    });
    return NextResponse.json({ todo });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/todos/:id — delete a todo.
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  await wait(DELAY);
  try {
    await prisma.todo.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}

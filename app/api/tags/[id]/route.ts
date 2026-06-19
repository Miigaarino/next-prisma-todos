import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleError } from "@/lib/db-error";
import { updateTagSchema } from "@/lib/validators/tag";
import { DELAY, wait } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/tags/:id — fetch a single tag and its todos.
export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  await wait(DELAY);
  const tag = await prisma.tag.findUnique({
    where: { id },
    include: {
      todos: { select: { id: true, title: true, isCompleted: true } },
    },
  });

  if (!tag) {
    return NextResponse.json({ error: "Tag not found" }, { status: 404 });
  }
  return NextResponse.json({ tag });
}

// PATCH /api/tags/:id — partial update.
export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateTagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }

  await wait(DELAY);
  try {
    const tag = await prisma.tag.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ tag });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/tags/:id — delete a tag (todos are kept; the link is removed).
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  await wait(DELAY);
  try {
    await prisma.tag.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleError(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleError } from "@/lib/db-error";
import { createTagSchema } from "@/lib/validators/tag";
import { DELAY, wait } from "@/lib/utils";

// GET /api/tags — list all tags with how many todos use each.
export async function GET() {
  await wait(DELAY);
  const tags = await prisma.tag.findMany({
    include: { _count: { select: { todos: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ tags });
}

// POST /api/tags — create a tag.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createTagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }

  await wait(DELAY);
  try {
    const tag = await prisma.tag.create({ data: parsed.data });
    return NextResponse.json({ tag }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

import { NextResponse } from 'next/server'
import { Prisma } from '@/generated/client'

// Translate Prisma errors into JSON responses.
export function handleError(error: unknown): NextResponse {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    }
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'A record with that value already exists' }, { status: 409 })
    }
  }
  console.error(error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}

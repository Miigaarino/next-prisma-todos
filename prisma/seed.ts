import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/client'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Idempotent: clear existing data so re-seeding is safe.
  await prisma.todo.deleteMany()
  await prisma.tag.deleteMany()

  await prisma.tag.createMany({
    data: [
      { name: 'work', color: '#2563eb' },
      { name: 'personal', color: '#16a34a' },
      { name: 'urgent', color: '#dc2626' },
      { name: 'errand', color: '#ca8a04' },
    ],
  })

  const todos = [
    { title: 'Finish the todo API', isCompleted: true, tags: ['work'] },
    { title: 'Write tests', isCompleted: false, tags: ['work'] },
    { title: 'Buy groceries', isCompleted: false, tags: ['personal', 'errand'] },
    { title: 'Pay rent', isCompleted: false, tags: ['personal', 'urgent'] },
    { title: 'Read a book', isCompleted: false, tags: [] },
  ]

  for (const { tags, ...todo } of todos) {
    await prisma.todo.create({
      data: { ...todo, tags: { connect: tags.map((name) => ({ name })) } },
    })
  }

  const todoCount = await prisma.todo.count()
  const tagCount = await prisma.tag.count()
  console.log(`Seeded ${todoCount} todos and ${tagCount} tags.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

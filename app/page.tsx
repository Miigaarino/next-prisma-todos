import { prisma } from "@/lib/prisma";
import { redirect } from "next/dist/server/api-utils";
import { Suspense } from "react";

export default function Home() {
  return (
    <div>
      <p>TODOS</p>
      <Suspense fallback={<p>LOADING...</p>}>
        <Todos />
      </Suspense>
    </div>
  );
}

async function Todos() {
  // const user = getUser();
  // if(!user){
  //   redirect("/login")
  // }

  const todos = await prisma.todo.findMany();
  // const todos = await sql(`SELECT * FROM todos;`);
  return (
    <div>
      {todos.map((todo) => (
        <div key={todo.id}>
          <p>{todo.title}</p>
        </div>
      ))}
    </div>
  );
}

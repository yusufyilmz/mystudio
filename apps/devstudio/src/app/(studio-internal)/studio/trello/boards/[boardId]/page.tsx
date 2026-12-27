import { notFound } from "next/navigation";

import { openBoard } from "@/lib/boards/get-board-access";
export default async function BoardPage({ params }: { params: Promise<{ boardId: string }> }) {
  if (!(await openBoard((await params).boardId))) notFound();
  return null;
}

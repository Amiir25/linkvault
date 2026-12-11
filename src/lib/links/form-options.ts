// src/lib/links/form-options.ts
import "server-only";
import {prisma} from "@/lib/prisma";
import { getFolderTree } from "@/lib/folders/queries";

export async function getLinkFormOptions(userId: string) {
  const [{ flat }, tags] = await Promise.all([
    getFolderTree(userId),
    prisma.tag.findMany({
      where: { userId },
      select: { name: true, _count: { select: { links: true } } },
      orderBy: { name: "asc" },
      take: 500,
    }),
  ]);

  return {
    folders: flat.map((f) => ({ id: f.id, path: f.path, depth: f.depth })),
    tags: tags.map((t) => ({ name: t.name, count: t._count.links })),
  };
}
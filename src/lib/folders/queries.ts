// src/lib/folders/queries.ts
import "server-only";
import { cache } from "react";
import {prisma} from "@/lib/prisma";
import { buildFolderTree } from "./tree";

// cache() = one database round trip per request, however many components call it
export const getFolderTree = cache(async (userId: string) => {
  const [rows, grouped] = await Promise.all([
    prisma.folder.findMany({
      where: { userId },
      select: { id: true, name: true, parentId: true },
    }),
    prisma.link.groupBy({
      by: ["folderId"],
      where: { userId, isArchived: false },
      _count: { _all: true },
    }),
  ]);

  const ownCounts = new Map<string, number>();
  let all = 0;
  let unfiled = 0;
  for (const g of grouped) {
    all += g._count._all;
    if (g.folderId) ownCounts.set(g.folderId, g._count._all);
    else unfiled = g._count._all;
  }

  const { tree, flat } = buildFolderTree(rows, ownCounts);
  return { tree, flat, totals: { all, unfiled } };
});
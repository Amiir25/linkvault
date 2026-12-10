"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const schema = z.object({
  id: z.string().min(1).max(64),
  isFavorite: z.boolean(),
});

export async function setFavoriteAction(id: string, isFavorite: boolean) {
  const { user } = await requireSession();

  const parsed = schema.safeParse({ id, isFavorite });
  if (!parsed.success) return;

  // userId in the where clause means you can only change your own links
  await prisma.link.updateMany({
    where: { id: parsed.data.id, userId: user.id },
    data: { isFavorite: parsed.data.isFavorite },
  });

  revalidatePath("/dashboard");
}
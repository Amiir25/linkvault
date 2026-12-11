// actions.ts
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import {prisma} from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/session";
import { MAX_FOLDER_DEPTH, MAX_FOLDERS, type FolderRow } from "@/lib/folders/tree";

export type FolderFormState = {
  ok?: boolean;
  error?: string; // shown in an alert
  fieldError?: string; // shown under the Name field
  value?: string;
};

const DUPLICATE = "You already have a folder with this name here.";
const GENERIC = "Something went wrong. Please try again.";
const GONE = "That folder no longer exists.";

const nameSchema = z
  .string()
  .transform((s) => s.replace(/\s+/g, " ").trim())
  .pipe(z.string().min(1, "Enter a name").max(50, "Name must be 50 characters or fewer"));

async function loadRows(userId: string) {
  return prisma.folder.findMany({
    where: { userId },
    select: { id: true, name: true, parentId: true },
  });
}

function depthOf(byId: Map<string, FolderRow>, id: string) {
  let depth = 0;
  let current: string | null = id;
  while (current && depth <= MAX_FOLDER_DEPTH + 1) {
    const row = byId.get(current);
    if (!row) break;
    depth++;
    current = row.parentId;
  }
  return depth;
}

function hasSibling(rows: FolderRow[], parentId: string | null, name: string, exceptId?: string) {
  const lower = name.toLowerCase();
  return rows.some(
    (r) => r.parentId === parentId && r.id !== exceptId && r.name.toLowerCase() === lower
  );
}

function revalidateAll() {
  revalidatePath("/folders");
  revalidatePath("/dashboard");
}

export async function createFolderAction(
  parentId: string | null,
  _prev: FolderFormState,
  formData: FormData
): Promise<FolderFormState> {
  const { user } = await requireSession();
  const rawName = String(formData.get("name") ?? "");

  const parsed = nameSchema.safeParse(rawName);
  if (!parsed.success) return { fieldError: parsed.error.issues[0]?.message, value: rawName };
  const name = parsed.data;

  const rows = await loadRows(user.id);
  if (rows.length >= MAX_FOLDERS) {
    return { error: `You've reached the limit of ${MAX_FOLDERS} folders.`, value: name };
  }

  if (parentId) {
    const byId = new Map(rows.map((r) => [r.id, r]));
    if (!byId.has(parentId)) return { error: GONE, value: name };
    if (depthOf(byId, parentId) >= MAX_FOLDER_DEPTH) {
      return {
        error: `Folders can be nested ${MAX_FOLDER_DEPTH} levels deep at most.`,
        value: name,
      };
    }
  }

  if (hasSibling(rows, parentId, name)) return { fieldError: DUPLICATE, value: name };

  try {
    await prisma.folder.create({ data: { userId: user.id, parentId, name } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { fieldError: DUPLICATE, value: name };
    }
    console.error(e);
    return { error: GENERIC, value: name };
  }

  revalidateAll();
  return { ok: true };
}

export async function renameFolderAction(
  id: string,
  _prev: FolderFormState,
  formData: FormData
): Promise<FolderFormState> {
  const { user } = await requireSession();
  const rawName = String(formData.get("name") ?? "");

  const parsed = nameSchema.safeParse(rawName);
  if (!parsed.success) return { fieldError: parsed.error.issues[0]?.message, value: rawName };
  const name = parsed.data;

  const rows = await loadRows(user.id);
  const folder = rows.find((r) => r.id === id);
  if (!folder) return { error: GONE, value: name };
  if (folder.name === name) return { ok: true };

  if (hasSibling(rows, folder.parentId, name, id)) {
    return { fieldError: DUPLICATE, value: name };
  }

  try {
    await prisma.folder.updateMany({ where: { id, userId: user.id }, data: { name } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { fieldError: DUPLICATE, value: name };
    }
    console.error(e);
    return { error: GENERIC, value: name };
  }

  revalidateAll();
  return { ok: true };
}

export async function deleteFolderAction(id: string): Promise<{ error?: string }> {
  const { user } = await requireSession();

  try {
    await prisma.folder.deleteMany({ where: { id, userId: user.id } });
  } catch (e) {
    console.error(e);
    return { error: GENERIC };
  }

  revalidateAll();
  return {};
}
// src/app/(app)/links/actions.ts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {prisma} from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/session";
import { normalizeUrl } from "@/lib/links/normalize-url";
import { detectPlatform } from "@/lib/links/detect-platform";
import { fetchLinkMetadata } from "@/lib/links/fetch-metadata";
import { normalizeTags } from "@/lib/links/tags";
import {
  URL_ERROR,
  linkSchema,
  toFieldErrors,
  type LinkFormState,
} from "@/lib/links/link-schema";

const DUPLICATE = "You've already saved this link.";
const GENERIC = "Something went wrong. Please try again.";
const GONE = "This link no longer exists.";

type FieldErrors = NonNullable<LinkFormState["fieldErrors"]>;

function readForm(formData: FormData) {
  const raw = {
    url: String(formData.get("url") ?? ""),
    title: String(formData.get("title") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    folderId: String(formData.get("folderId") ?? "").trim(),
  };
  const rawTags = formData.getAll("tags").map(String);
  const isFavorite = formData.get("isFavorite") === "on";
  return { raw, rawTags, isFavorite, values: { ...raw, tags: rawTags, isFavorite } };
}

type Parsed =
  | { ok: false; fieldErrors: FieldErrors }
  | {
      ok: true;
      data: {
        url: string;
        normalizedUrl: string;
        title: string;
        notes: string;
        folderId: string | null;
        tags: string[];
      };
    };

async function parseInput(userId: string, form: ReturnType<typeof readForm>): Promise<Parsed> {
  const fieldErrors: FieldErrors = {};

  const parsed = linkSchema.safeParse(form.raw);
  if (!parsed.success) Object.assign(fieldErrors, toFieldErrors(parsed.error));

  const tagResult = normalizeTags(form.rawTags);
  if (tagResult.error) fieldErrors.tags = tagResult.error;

  // The folder must be one of THIS user's folders: never trust the posted id
  let folderId: string | null = null;
  if (form.raw.folderId) {
    const folder = await prisma.folder.findFirst({
      where: { id: form.raw.folderId, userId },
      select: { id: true },
    });
    if (folder) folderId = folder.id;
    else fieldErrors.folderId = "Choose one of your folders.";
  }

  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const normalized = normalizeUrl(parsed.data.url);
  if (!normalized) return { ok: false, fieldErrors: { url: URL_ERROR } };

  return {
    ok: true,
    data: {
      ...normalized,
      title: parsed.data.title,
      notes: parsed.data.notes,
      folderId,
      tags: tagResult.tags,
    },
  };
}

const tagWhere = (userId: string, name: string) => ({ userId_name: { userId, name } });

const connectOrCreate = (userId: string, names: string[]) =>
  names.map((name) => ({ where: tagWhere(userId, name), create: { userId, name } }));

function isKnownError(e: unknown, code: string) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
}

function revalidateAll() {
  revalidatePath("/dashboard");
  revalidatePath("/folders");
}

export async function createLinkAction(
  _prev: LinkFormState,
  formData: FormData
): Promise<LinkFormState> {
  const { user } = await requireSession();
  const form = readForm(formData);

  const result = await parseInput(user.id, form);
  if (!result.ok) return { fieldErrors: result.fieldErrors, values: form.values };
  const { data } = result;

  const existing = await prisma.link.findUnique({
    where: { userId_normalizedUrl: { userId: user.id, normalizedUrl: data.normalizedUrl } },
    select: { id: true },
  });
  if (existing) return { error: DUPLICATE, values: form.values };

  const metadata = await fetchLinkMetadata(data.url);

  try {
    await prisma.link.create({
      data: {
        userId: user.id,
        url: data.url,
        normalizedUrl: data.normalizedUrl,
        title: data.title,
        description: metadata?.description,
        notes: data.notes || undefined,
        imageUrl: metadata?.imageUrl,
        faviconUrl: metadata?.faviconUrl,
        siteName: metadata?.siteName,
        platform: detectPlatform(data.url),
        isFavorite: form.isFavorite,
        folderId: data.folderId,
        tags: { connectOrCreate: connectOrCreate(user.id, data.tags) },
      },
    });
  } catch (e) {
    if (isKnownError(e, "P2002")) return { error: DUPLICATE, values: form.values };
    console.error(e);
    return { error: GENERIC, values: form.values };
  }

  revalidateAll();
  redirect("/dashboard");
}

export async function updateLinkAction(
  id: string,
  _prev: LinkFormState,
  formData: FormData
): Promise<LinkFormState> {
  const { user } = await requireSession();
  const form = readForm(formData);

  const result = await parseInput(user.id, form);
  if (!result.ok) return { fieldErrors: result.fieldErrors, values: form.values };
  const { data } = result;

  const current = await prisma.link.findFirst({
    where: { id, userId: user.id },
    select: { url: true, normalizedUrl: true, tags: { select: { name: true } } },
  });
  if (!current) return { error: GONE, values: form.values };

  const currentTags = current.tags.map((t) => t.name);
  const added = data.tags.filter((t) => !currentTags.includes(t));
  const removed = currentTags.filter((t) => !data.tags.includes(t));

  const changes: Prisma.LinkUncheckedUpdateInput = {
    title: data.title,
    notes: data.notes || null,
    isFavorite: form.isFavorite,
    folderId: data.folderId,
    tags: {
      connectOrCreate: connectOrCreate(user.id, added),
      disconnect: removed.map((name) => tagWhere(user.id, name)),
    },
  };

  const urlChanged = data.url !== current.url;
  const keyChanged = data.normalizedUrl !== current.normalizedUrl;

  if (urlChanged || keyChanged) {
    changes.url = data.url;
    changes.normalizedUrl = data.normalizedUrl;
    changes.platform = detectPlatform(data.url);
  }

  // Only a genuinely different link needs a duplicate check and fresh metadata
  if (keyChanged) {
    const duplicate = await prisma.link.findUnique({
      where: { userId_normalizedUrl: { userId: user.id, normalizedUrl: data.normalizedUrl } },
      select: { id: true },
    });
    if (duplicate) return { error: DUPLICATE, values: form.values };

    const metadata = await fetchLinkMetadata(data.url);
    changes.description = metadata?.description ?? null;
    changes.imageUrl = metadata?.imageUrl ?? null;
    changes.faviconUrl = metadata?.faviconUrl ?? null;
    changes.siteName = metadata?.siteName ?? null;
  }

  try {
    await prisma.link.update({ where: { id, userId: user.id }, data: changes });
  } catch (e) {
    if (isKnownError(e, "P2002")) return { error: DUPLICATE, values: form.values };
    if (isKnownError(e, "P2025")) return { error: GONE, values: form.values };
    console.error(e);
    return { error: GENERIC, values: form.values };
  }

  revalidateAll();
  redirect("/dashboard");
}

export async function deleteLinkAction(
  id: string,
  goToDashboard = false
): Promise<{ error?: string }> {
  const { user } = await requireSession();

  try {
    await prisma.link.deleteMany({ where: { id, userId: user.id } });
  } catch (e) {
    console.error(e);
    return { error: GENERIC };
  }

  revalidateAll();
  if (goToDashboard) redirect("/dashboard");
  return {};
}
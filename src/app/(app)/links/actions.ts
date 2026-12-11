"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {prisma} from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/session";
import { normalizeUrl } from "@/lib/links/normalize-url";
import { detectPlatform } from "@/lib/links/detect-platform";
import { fetchLinkMetadata } from "@/lib/links/fetch-metadata";
import {
  URL_ERROR,
  linkSchema,
  toFieldErrors,
  type LinkFormState,
} from "@/lib/links/link-schema";

const DUPLICATE = "You've already saved this link.";
const GENERIC = "Something went wrong. Please try again.";

function readForm(formData: FormData) {
  const raw = {
    url: String(formData.get("url") ?? ""),
    title: String(formData.get("title") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
  const isFavorite = formData.get("isFavorite") === "on";
  return { raw, isFavorite, values: { ...raw, isFavorite } };
}

function isUniqueViolation(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

export async function createLinkAction(
  _prev: LinkFormState,
  formData: FormData
): Promise<LinkFormState> {
  const { user } = await requireSession();
  const { raw, isFavorite, values } = readForm(formData);

  const parsed = linkSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const normalized = normalizeUrl(parsed.data.url);
  if (!normalized) return { fieldErrors: { url: URL_ERROR }, values };

  const existing = await prisma.link.findUnique({
    where: {
      userId_normalizedUrl: { userId: user.id, normalizedUrl: normalized.normalizedUrl },
    },
    select: { id: true },
  });
  if (existing) return { error: DUPLICATE, values };

  const metadata = await fetchLinkMetadata(normalized.url);

  try {
    await prisma.link.create({
      data: {
        userId: user.id,
        url: normalized.url,
        normalizedUrl: normalized.normalizedUrl,
        title: parsed.data.title,
        description: metadata?.description,
        notes: parsed.data.notes || undefined,
        imageUrl: metadata?.imageUrl,
        faviconUrl: metadata?.faviconUrl,
        siteName: metadata?.siteName,
        platform: detectPlatform(normalized.url),
        isFavorite,
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { error: DUPLICATE, values };
    console.error(e);
    return { error: GENERIC, values };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function updateLinkAction(
  id: string,
  _prev: LinkFormState,
  formData: FormData
): Promise<LinkFormState> {
  const { user } = await requireSession();
  const { raw, isFavorite, values } = readForm(formData);

  const parsed = linkSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const normalized = normalizeUrl(parsed.data.url);
  if (!normalized) return { fieldErrors: { url: URL_ERROR }, values };

  const current = await prisma.link.findFirst({
    where: { id, userId: user.id },
    select: { url: true, normalizedUrl: true },
  });
  if (!current) return { error: "This link no longer exists.", values };

  const urlChanged = normalized.url !== current.url;
  const keyChanged = normalized.normalizedUrl !== current.normalizedUrl;
  const source: Prisma.LinkUpdateManyMutationInput = {};

  if (urlChanged || keyChanged) {
    source.url = normalized.url;
    source.normalizedUrl = normalized.normalizedUrl;
    source.platform = detectPlatform(normalized.url);
  }

  // Only a genuinely different link needs a duplicate check and fresh metadata
  if (keyChanged) {
    const duplicate = await prisma.link.findUnique({
      where: {
        userId_normalizedUrl: { userId: user.id, normalizedUrl: normalized.normalizedUrl },
      },
      select: { id: true },
    });
    if (duplicate) return { error: DUPLICATE, values };

    const metadata = await fetchLinkMetadata(normalized.url);
    // null (not undefined) so stale data from the old URL is cleared
    source.description = metadata?.description ?? null;
    source.imageUrl = metadata?.imageUrl ?? null;
    source.faviconUrl = metadata?.faviconUrl ?? null;
    source.siteName = metadata?.siteName ?? null;
  }

  try {
    const { count } = await prisma.link.updateMany({
      where: { id, userId: user.id },
      data: {
        ...source,
        title: parsed.data.title,
        notes: parsed.data.notes || null,
        isFavorite,
      },
    });
    if (count === 0) return { error: "This link no longer exists.", values };
  } catch (e) {
    if (isUniqueViolation(e)) return { error: DUPLICATE, values };
    console.error(e);
    return { error: GENERIC, values };
  }

  revalidatePath("/dashboard");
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

  revalidatePath("/dashboard");
  if (goToDashboard) redirect("/dashboard"); // outside try/catch
  return {};
}
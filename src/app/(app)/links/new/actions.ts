"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/session";
import { isHttpUrl, normalizeUrl } from "@/lib/links/normalize-url";
import { detectPlatform } from "@/lib/links/detect-platform";
import { fetchLinkMetadata } from "@/lib/links/fetch-metadata";

const schema = z.object({
  url: z
    .string()
    .trim()
    .max(2048, "That link is too long")
    .refine(isHttpUrl, "Enter a valid link starting with http:// or https://"),
    title: z
    .string()
    .trim()
    .min(1, "Enter a title")
    .max(200, "Title is too long"),
  notes: z.string().trim().max(2000, "Notes are too long"),
});

export type NewLinkState = {
  error?: string;
  fieldErrors?: Partial<Record<"url" | "title" | "notes", string>>;
  values?: { url: string; title: string; notes: string; isFavorite: boolean };
};

export async function createLinkAction(
  _prev: NewLinkState,
  formData: FormData
): Promise<NewLinkState> {
  const { user } = await requireSession();

  const raw = {
    url: String(formData.get("url") ?? ""),
    title: String(formData.get("title") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
  const isFavorite = formData.get("isFavorite") === "on";
  const values = { ...raw, isFavorite };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: NonNullable<NewLinkState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof typeof fieldErrors;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { fieldErrors, values };
  }

  const normalized = normalizeUrl(parsed.data.url);
  if (!normalized) {
    return {
      fieldErrors: { url: "Enter a valid link starting with http:// or https://" },
      values,
    };
  }

  // Cheap duplicate check first, so we don't fetch a page we won't save
  const existing = await prisma.link.findUnique({
    where: {
      userId_normalizedUrl: { userId: user.id, normalizedUrl: normalized.normalizedUrl },
    },
    select: { id: true },
  });
  if (existing) return { error: "You've already saved this link.", values };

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
    // Two requests racing past the check above hit the unique constraint
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "You've already saved this link.", values };
    }
    console.error(e);
    return { error: "Something went wrong. Please try again.", values };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
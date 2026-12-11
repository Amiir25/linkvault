// src/app/(app)/links/[id]/edit/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { getLinkFormOptions } from "@/lib/links/form-options";
import {prisma} from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { updateLinkAction } from "../../actions";
import { FormSkeleton } from "../../form-skeleton";
import { LinkForm } from "../../link-form";
import { DeleteLinkButton } from "./delete-link-button";

export default function EditLinkPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-md md:py-gutter-xl">
      <header className="flex items-center gap-gutter-sm pt-gutter-xs">
        <BackLink href="/dashboard" label="Back to dashboard" />
        <h1 className="text-headline-md text-on-surface">Edit link</h1>
      </header>

      <main>
        <Suspense fallback={<FormSkeleton />}>
          <EditLinkContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function EditLinkContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireSession();

  const [link, options] = await Promise.all([
    prisma.link.findFirst({
      where: { id, userId: user.id },
      select: {
        id: true,
        url: true,
        title: true,
        notes: true,
        isFavorite: true,
        folderId: true,
        tags: { select: { name: true }, orderBy: { name: "asc" } },
      },
    }),
    getLinkFormOptions(user.id),
  ]);
  if (!link) notFound();

  return (
    <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
      <LinkForm
        action={updateLinkAction.bind(null, link.id)}
        folders={options.folders}
        tagSuggestions={options.tags}
        initialValues={{
          url: link.url,
          title: link.title ?? "",
          notes: link.notes ?? "",
          isFavorite: link.isFavorite,
          folderId: link.folderId ?? "",
          tags: link.tags.map((t) => t.name),
        }}
        submitLabel="Save changes"
        pendingLabel="Saving…"
        footer={<DeleteLinkButton linkId={link.id} title={link.title || link.url} />}
      />
    </article>
  );
}
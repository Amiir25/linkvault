// page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {prisma} from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { updateLinkAction } from "../../actions";
import { LinkForm } from "../../link-form";
import { DeleteLinkButton } from "./delete-link-button";

export default function EditLinkPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-md md:py-gutter-xl">
      <header className="flex items-center gap-gutter-sm pt-gutter-xs">
        <Link
          href="/dashboard"
          aria-label="Back to dashboard"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </Link>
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

  const link = await prisma.link.findFirst({
    where: { id, userId: user.id },
    select: { id: true, url: true, title: true, notes: true, isFavorite: true },
  });
  if (!link) notFound();

  return (
    <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
      <LinkForm
        action={updateLinkAction.bind(null, link.id)}
        initialValues={{
          url: link.url,
          title: link.title ?? "",
          notes: link.notes ?? "",
          isFavorite: link.isFavorite,
        }}
        submitLabel="Save changes"
        pendingLabel="Saving…"
        footer={<DeleteLinkButton linkId={link.id} title={link.title || link.url} />}
      />
    </article>
  );
}

function FormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-[28rem] animate-pulse rounded-xl bg-surface-container-high"
    />
  );
}
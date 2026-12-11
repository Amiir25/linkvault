// src/app/(app)/links/new/page.tsx
import { Suspense } from "react";
import { BackLink } from "@/components/back-link";
import { getLinkFormOptions } from "@/lib/links/form-options";
import { requireSession } from "@/lib/session";
import { createLinkAction } from "../actions";
import { FormSkeleton } from "../form-skeleton";
import { LinkForm } from "../link-form";

export default function NewLinkPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-md md:py-gutter-xl">
      <header className="flex items-center gap-gutter-sm pt-gutter-xs">
        <BackLink href="/dashboard" label="Back to dashboard" />
        <h1 className="text-headline-md text-on-surface">Add link</h1>
      </header>

      <main>
        <Suspense fallback={<FormSkeleton />}>
          <NewLinkContent />
        </Suspense>
      </main>
    </div>
  );
}

async function NewLinkContent() {
  const { user } = await requireSession();
  const { folders, tags } = await getLinkFormOptions(user.id);

  return (
    <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
      <LinkForm
        action={createLinkAction}
        folders={folders}
        tagSuggestions={tags}
        submitLabel="Save link"
        pendingLabel="Saving…"
        urlHint="Paste a link from anywhere."
      />
    </article>
  );
}
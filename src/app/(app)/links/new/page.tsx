import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createLinkAction } from "../actions";
import { LinkForm } from "../link-form";

export default function NewLinkPage() {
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
        <h1 className="text-headline-md text-on-surface">Add link</h1>
      </header>

      <main>
        <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
          <LinkForm
            action={createLinkAction}
            submitLabel="Save link"
            pendingLabel="Saving…"
            urlHint="Paste a link from anywhere."
          />
        </article>
      </main>
    </div>
  );
}
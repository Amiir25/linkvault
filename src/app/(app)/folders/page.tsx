// page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { Bookmark, Folder, Inbox } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { getFolderTree } from "@/lib/folders/queries";
import { requireSession } from "@/lib/session";
import { FolderBranch } from "./folder-row";
import { NewFolderButton } from "./new-folder-button";

export default function FoldersPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-md px-page-margin py-gutter-md md:max-w-xl md:py-gutter-xl">
      <header className="flex items-center justify-between pt-gutter-xs">
        <div className="flex items-center gap-gutter-sm">
          <BackLink href="/dashboard" label="Back to dashboard" />
          <h1 className="text-headline-md text-on-surface">Folders</h1>
        </div>
        <NewFolderButton variant="icon" />
      </header>

      <main>
        <Suspense fallback={<FoldersSkeleton />}>
          <FolderOverview />
        </Suspense>
      </main>
    </div>
  );
}

async function FolderOverview() {
  const { user } = await requireSession();
  const { tree, totals } = await getFolderTree(user.id);

  const quickRow =
    "flex min-h-14 items-center justify-between gap-gutter-sm px-gutter-md py-2.5 transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary";

  return (
    <div className="flex flex-col gap-gutter-md">
      <section className="divide-y divide-outline-variant/40 overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-sm">
        <Link href="/dashboard" className={quickRow}>
          <span className="flex items-center gap-3 text-title-md text-on-surface">
            <Bookmark aria-hidden="true" className="size-6 text-primary" />
            All links
          </span>
          <span className="text-body-md tabular-nums text-on-surface-variant">{totals.all}</span>
        </Link>
        <Link href="/dashboard?folder=unfiled" className={quickRow}>
          <span className="flex items-center gap-3 text-title-md text-on-surface">
            <Inbox aria-hidden="true" className="size-6 text-on-surface-variant" />
            Unfiled
          </span>
          <span className="text-body-md tabular-nums text-on-surface-variant">
            {totals.unfiled}
          </span>
        </Link>
      </section>

      {tree.length === 0 ? (
        <section className="flex flex-col items-center gap-gutter-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-xl text-center shadow-sm">
          <div
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container"
          >
            <Folder className="size-8" strokeWidth={1.75} />
          </div>
          <div className="flex max-w-xs flex-col gap-gutter-xs">
            <h2 className="text-title-lg text-on-surface">No folders yet</h2>
            <p className="text-pretty text-body-md text-on-surface-variant">
              Create folders to organize saved links by project, topic, or reading list.
            </p>
          </div>
          <NewFolderButton variant="primary" />
        </section>
      ) : (
        <section className="flex flex-col rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-sm shadow-sm">
          {tree.map((node) => (
            <FolderBranch key={node.id} node={node} />
          ))}
        </section>
      )}
    </div>
  );
}

function FoldersSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-gutter-md">
      <div className="h-28 rounded-xl bg-surface-container-high" />
      <div className="h-64 rounded-xl bg-surface-container-high" />
    </div>
  );
}
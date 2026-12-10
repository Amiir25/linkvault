import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { LinkFilters } from "./link-filters";
import { LinkList } from "./link-list";
import type { RawParams } from "./list-params";
import { FiltersSkeleton, ListSkeleton } from "./skeletons";

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  return (
    <>
      <main className="flex flex-1 flex-col gap-gutter-md px-page-margin pb-28 md:px-gutter-xl">
        <Suspense fallback={<FiltersSkeleton />}>
          <LinkFilters searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<ListSkeleton />}>
          <LinkList searchParams={searchParams} />
        </Suspense>
      </main>

      <Link
        href="/links/new"
        className="fixed bottom-6 right-5 z-20 inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-full bg-primary px-5 py-3 text-label-lg text-on-primary shadow-fab transition-[transform,background-color] hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-95 md:bottom-8 md:right-8"
      >
        <Plus aria-hidden="true" className="size-5" />
        Add link
      </Link>
    </>
  );
}
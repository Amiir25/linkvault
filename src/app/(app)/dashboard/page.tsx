import { Plus } from "lucide-react";
import { EmptyState } from "./empty-state";
import { LinkFilters } from "./link-filters";

export default function DashboardPage() {
  return (
    <>
      <main className="flex flex-1 flex-col gap-gutter-md px-page-margin pb-28 md:px-gutter-xl">
        <LinkFilters />
        <EmptyState />
      </main>

      <button
        type="button"
        className="fixed bottom-6 right-5 z-20 inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-full bg-primary px-5 py-3 text-label-lg text-on-primary shadow-fab transition-[transform,background-color] hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-95 md:bottom-8 md:right-8"
      >
        <Plus aria-hidden="true" className="size-5" />
        Add link
      </button>
    </>
  );
}
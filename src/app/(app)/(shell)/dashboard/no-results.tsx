// no-results.tsx
import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/button";

export function NoResults() {
  return (
    <section className="my-gutter-md flex flex-col items-center gap-gutter-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-xl text-center shadow-sm md:mx-auto md:max-w-lg">
      <div
        aria-hidden="true"
        className="flex size-16 items-center justify-center rounded-full bg-secondary-container/70 text-primary"
      >
        <SearchX className="size-8" strokeWidth={1.75} />
      </div>
      <div className="flex max-w-xs flex-col gap-gutter-xs">
        <h2 className="text-title-lg text-on-surface">No matching links</h2>
        <p className="text-pretty text-body-md text-on-surface-variant">
          Try another search term or switch back to all saved links.
        </p>
      </div>
      <ButtonLink href="/dashboard" fullWidth={false}>
        Reset filters
      </ButtonLink>
    </section>
  );
}
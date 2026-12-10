import { Bookmark } from "lucide-react";
import { Button, ButtonLink } from "@/components/button";

export function EmptyState() {
  return (
    <section className="my-gutter-md flex flex-col items-center gap-gutter-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-xl text-center shadow-sm md:mx-auto md:max-w-lg">
      <div
        aria-hidden="true"
        className="flex size-16 items-center justify-center rounded-full bg-secondary-container/70 text-primary"
      >
        <Bookmark className="size-8" strokeWidth={1.75} />
      </div>
      <div className="flex max-w-xs flex-col gap-gutter-xs">
        <h2 className="text-title-lg text-on-surface">Your vault is clear</h2>
        <p className="text-pretty text-body-md text-on-surface-variant">
          Save links from Instagram, YouTube, GitHub, or anywhere on the web to
          find them here later.
        </p>
      </div>

      <ButtonLink href="/links/new" fullWidth={false}>
        Add your first link
      </ButtonLink>
    </section>
  );
}

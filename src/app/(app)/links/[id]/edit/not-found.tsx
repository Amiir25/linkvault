// not-found.tsx
import { ButtonLink } from "@/components/button";

export default function LinkNotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-gutter-md px-page-margin text-center">
      <h1 className="text-headline-lg text-on-surface">Link not found</h1>
      <p className="text-body-md text-on-surface-variant">
        This link is not in your vault. It may have been deleted.
      </p>
      <ButtonLink href="/dashboard" fullWidth={false}>
        Back to dashboard
      </ButtonLink>
    </div>
  );
}
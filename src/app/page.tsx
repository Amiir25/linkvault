import { Bookmark } from "lucide-react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/button";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-page-margin py-gutter-xl md:max-w-3xl md:px-gutter-xl">
      <header className="pt-gutter-md">
        <Logo />
      </header>

      <div className="flex flex-1 flex-col md:justify-center md:gap-gutter-xl">
        <main className="my-auto flex flex-col gap-gutter-lg py-section md:my-0 md:py-0">
          <div
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-xl bg-secondary-container/70 text-primary"
          >
            <Bookmark className="size-8" strokeWidth={1.75} />
          </div>

          <div className="flex flex-col gap-gutter-md">
            <h1 className="text-balance text-display-lg-mobile text-on-surface md:text-display-lg lg:text-display-xl">
              Never lose a good link again.
            </h1>
            <p className="text-pretty text-body-lg text-on-surface-variant md:max-w-xl">
              One calm personal library for every post, video, repo, and article.
            </p>
          </div>
        </main>

        <footer className="flex flex-col gap-gutter-sm pb-gutter-md md:flex-row md:items-center md:pb-0">
          <ButtonLink href="/sign-in" className="md:w-auto">
            Log in
          </ButtonLink>
          <ButtonLink href="/sign-up" variant="tertiary" className="md:w-auto">
            Create an account
          </ButtonLink>
        </footer>
      </div>
    </div>
  );
}
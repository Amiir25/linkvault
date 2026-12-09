import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <>
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="text-headline-lg text-on-surface">Create your vault</h1>
        <p className="text-body-md text-on-surface-variant">
          Start saving links from anywhere in seconds.
        </p>
      </div>

      <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
        <SignUpForm />
      </article>

      <div className="flex items-center justify-center gap-gutter-xs text-body-md text-on-surface-variant">
        Already have an account?
        <Link
          href="/sign-in"
          className="inline-flex min-h-11 items-center rounded-default px-2 text-label-lg text-primary transition-colors hover:bg-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Sign in
        </Link>
      </div>
    </>
  );
}
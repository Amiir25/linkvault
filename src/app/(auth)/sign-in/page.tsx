// src/app/(auth)/sign-in/page.tsx
import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <>
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="text-headline-lg text-on-surface">Welcome back</h1>
        <p className="text-body-md text-on-surface-variant">
          Sign in to pick up where you left off.
        </p>
      </div>

      <article className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
        <SignInForm />
      </article>

      <div className="flex items-center justify-center gap-gutter-xs text-body-md text-on-surface-variant">
        New to LinkVault?
        <Link
          href="/sign-up"
          className="inline-flex min-h-11 items-center rounded-default px-2 text-label-lg text-primary transition-colors hover:bg-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Create an account
        </Link>
      </div>
    </>
  );
}

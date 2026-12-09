// app/(auth)/sign-in/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { RedirectIfSignedIn } from "../redirect-if-signed-in";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <h1 className="text-2xl font-bold">Sign in</h1>
      <SignInForm />
      <p className="text-sm text-neutral-600">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="font-medium underline">Create one</Link>
      </p>
    </main>
  );
}
import { RedirectIfSignedIn } from "../redirect-if-signed-in";
import { SignUpForm } from "./sign-up-form";
import Link from "next/link";
import { Suspense } from "react";



export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <h1 className="text-2xl font-bold">Create your account</h1>
      <SignUpForm />
      <p className="text-sm text-neutral-600">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}

// src/app/(auth)/sign-up/page.tsx (temporary)
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-headline-lg text-on-surface">Create your account</h1>
      <SignUpForm />
      <p className="text-body-md text-on-surface-variant">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium underline">Sign in</Link>
      </p>
    </>
  );
}
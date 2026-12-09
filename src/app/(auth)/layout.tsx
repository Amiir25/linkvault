import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { RedirectIfSignedIn } from "./redirect-if-signed-in";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-page-margin py-gutter-xl md:max-w-3xl md:px-gutter-xl">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>

      <header className="pt-gutter-md">
        <Logo />
      </header>

      <main className="flex flex-1 flex-col justify-center py-gutter-xl">
        <div className="flex w-full max-w-md flex-col gap-gutter-lg md:mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
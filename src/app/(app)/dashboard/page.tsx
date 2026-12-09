import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/button";
import { requireSession } from "@/lib/session";
import { signOutAction } from "../actions";

export default function DashboardPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-xl md:max-w-3xl md:px-gutter-xl">
      <header className="flex items-center justify-between pt-gutter-md">
        <Logo />
        <form action={signOutAction}>
          <Button type="submit" variant="tertiary" className="w-auto">
            Sign out
          </Button>
        </form>
      </header>

      <main className="flex flex-col gap-gutter-lg">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </main>
    </div>
  );
}

async function DashboardContent() {
  const { user, session } = await requireSession();

  return (
    <>
      <h1 className="text-headline-lg text-on-surface">Welcome, {user.name}</h1>

      <section className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-gutter-lg shadow-sm">
        <h2 className="mb-gutter-md text-title-md text-on-surface">Your session</h2>
        <dl className="grid gap-gutter-md text-body-md">
          <div>
            <dt className="text-label-md text-on-surface-variant">Email</dt>
            <dd className="text-on-surface">{user.email}</dd>
          </div>
          <div>
            <dt className="text-label-md text-on-surface-variant">User ID</dt>
            <dd className="break-all font-mono text-body-sm text-on-surface">{user.id}</dd>
          </div>
          <div>
            <dt className="text-label-md text-on-surface-variant">Session expires</dt>
            <dd className="text-on-surface">
              {session.expiresAt.toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-gutter-lg">
      <div className="h-[30px] w-2/3 rounded-sm bg-surface-container-high" />
      <div className="h-48 rounded-xl bg-surface-container-high" />
    </div>
  );
}
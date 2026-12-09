import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { requireSession } from "@/lib/session";
import { ProfileMenu } from "./profile-menu"

async function ProfileMenuLoader() {
  const { user } = await requireSession();
  return <ProfileMenu name={user.name} email={user.email} />;
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between bg-surface px-page-margin pb-gutter-sm pt-gutter-md md:px-gutter-xl">
      <Logo />
      <Suspense
        fallback={
          <span
            aria-hidden="true"
            className="size-11 rounded-full border border-outline-variant/60 bg-surface-container-lowest"
          />
        }
      >
        <ProfileMenuLoader />
      </Suspense>
    </header>
  );
}
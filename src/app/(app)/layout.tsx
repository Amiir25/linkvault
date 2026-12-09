import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { AppHeader } from "./app-header";

async function AuthGuard() {
  await requireSession();
  return null;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col md:max-w-3xl lg:max-w-5xl">
      <Suspense fallback={null}>
        <AuthGuard />
      </Suspense>
      <AppHeader />
      {children}
    </div>
  );
}
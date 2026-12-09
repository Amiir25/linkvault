import { Suspense } from "react";
import { requireSession } from "@/lib/session";

async function AuthGuard() {
  await requireSession();
  return null;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <AuthGuard />
      </Suspense>
      {children}
    </>
  );
}
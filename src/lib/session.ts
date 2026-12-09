import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// cache() means repeated calls in one request hit the database only once
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);

// Use in any protected page, layout, or server action
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}
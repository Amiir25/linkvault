import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { requireSession } from "@/lib/session";
import { EmptyState } from "./empty-state";
import { LinkCard } from "./link-card";
import { parseListParams, type RawParams } from "./list-params";
import { NoResults } from "./no-results";

const PAGE_SIZE = 60;

export async function LinkList({ searchParams }: { searchParams: Promise<RawParams> }) {
  const { user } = await requireSession();
  const { q, filter, platform } = parseListParams(await searchParams);

  const where: Prisma.LinkWhereInput = {
    userId: user.id, // always scope to the signed-in user
    isArchived: false,
    ...(filter === "favorites" ? { isFavorite: true } : {}),
    ...(platform ? { platform } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { url: { contains: q, mode: "insensitive" } },
            { notes: { contains: q, mode: "insensitive" } },
            { siteName: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const links = await prisma.link.findMany({
    where,
    orderBy: [{ savedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE,
    select: {
      id: true,
      url: true,
      title: true,
      notes: true,
      platform: true,
      isFavorite: true,
    },
  });

  if (links.length === 0) {
    return q || filter !== "all" ? <NoResults /> : <EmptyState />;
  }

  return (
    <ul className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 lg:grid-cols-3">
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard link={link} />
        </li>
      ))}
    </ul>
  );
}
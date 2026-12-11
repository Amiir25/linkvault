// link-list.tsx
import {prisma} from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getFolderTree } from "@/lib/folders/queries";
import { collectIds } from "@/lib/folders/tree";
import { requireSession } from "@/lib/session";
import { EmptyState } from "./empty-state";
import { folderFilterKey, resolveFolderFilter } from "./folder-filter";
import { LinkCard } from "./link-card";
import { dashboardHref, parseListParams, type RawParams } from "./list-params";
import { NoResults } from "./no-results";

const PAGE_SIZE = 60;

export async function LinkList({ searchParams }: { searchParams: Promise<RawParams> }) {
  const { user } = await requireSession();
  const { q, filter, platform, folder, tag } = parseListParams(await searchParams);
  const { flat } = await getFolderTree(user.id);

  const folderFilter = resolveFolderFilter(folder, flat);
  const folderKey = folderFilterKey(folderFilter);

  const and: Prisma.LinkWhereInput[] = [];
  if (filter === "favorites") and.push({ isFavorite: true });
  if (platform) and.push({ platform });
  if (folderFilter.kind === "unfiled") and.push({ folderId: null });
  if (folderFilter.kind === "folder") {
    and.push({ folderId: { in: collectIds(folderFilter.node) } }); // folder + its subfolders
  }
  if (tag) and.push({ tags: { some: { userId: user.id, name: tag } } });
  if (q) {
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { url: { contains: q, mode: "insensitive" } },
        { notes: { contains: q, mode: "insensitive" } },
        { siteName: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { some: { userId: user.id, name: { contains: q, mode: "insensitive" } } } },
      ],
    });
  }

  const links = await prisma.link.findMany({
    where: { userId: user.id, isArchived: false, AND: and },
    orderBy: [{ savedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE,
    select: {
      id: true,
      url: true,
      title: true,
      notes: true,
      platform: true,
      isFavorite: true,
      folderId: true,
      tags: { select: { name: true }, orderBy: { name: "asc" } },
    },
  });

  if (links.length === 0) {
    const filtered = q || filter !== "all" || folderKey || tag;
    return filtered ? <NoResults /> : <EmptyState />;
  }

  const pathById = new Map(flat.map((f) => [f.id, f.path]));
  const base = { q, filter, folder: folderKey, tag };

  return (
    <ul className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 lg:grid-cols-3">
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard
            link={{
              id: link.id,
              url: link.url,
              title: link.title,
              notes: link.notes,
              platform: link.platform,
              isFavorite: link.isFavorite,
              folderPath: link.folderId ? (pathById.get(link.folderId) ?? null) : null,
              tags: link.tags.map((t) => ({
                name: t.name,
                active: t.name === tag,
                // tapping the active tag again turns the filter off
                href: dashboardHref({ ...base, tag: t.name === tag ? "" : t.name }),
              })),
            }}
          />
        </li>
      ))}
    </ul>
  );
}
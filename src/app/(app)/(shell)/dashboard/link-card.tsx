// link-card.tsx  (replaced)
import Link from "next/link";
import { Folder } from "lucide-react";
import type { Platform } from "@/generated/prisma/client";
import { CardMenu } from "./card-menu";
import { FavoriteButton } from "./favorite-button";
import { PLATFORM_META } from "./platform-meta";

export type LinkCardData = {
  id: string;
  url: string;
  title: string | null;
  notes: string | null;
  platform: Platform;
  isFavorite: boolean;
  folderPath: string | null;
  tags: { name: string; href: string; active: boolean }[];
};

function hostnameOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function LinkCard({ link }: { link: LinkCardData }) {
  const { label, icon: Icon } = PLATFORM_META[link.platform];
  const host = hostnameOf(link.url);
  const source = link.platform === "WEB" || link.platform === "OTHER" ? `${label} · ${host}` : label;

  return (
    <article className="flex h-full flex-col gap-3 rounded-lg border border-outline-variant/40 bg-surface-container-lowest p-3.5 shadow-card transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h2 className="min-w-0 text-title-md text-on-surface">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {link.title || host}
          </a>
        </h2>
        <div className="-mr-2 -mt-2 flex shrink-0 items-center">
          <FavoriteButton linkId={link.id} isFavorite={link.isFavorite} />
          <CardMenu linkId={link.id} title={link.title || host} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-on-surface-variant">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <span className="truncate">{source}</span>
        </span>
        {link.folderPath && (
          <span className="inline-flex min-w-0 items-center gap-1">
            <Folder aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{link.folderPath}</span>
          </span>
        )}
      </div>

      {link.notes && (
        <p className="line-clamp-2 text-body-md text-on-surface-variant">{link.notes}</p>
      )}

      {link.tags.length > 0 && (
        <ul className="flex flex-wrap items-center gap-gutter-sm" aria-label="Tags">
          {link.tags.map((tag) => (
            <li key={tag.name}>
              <Link
                href={tag.href}
                aria-pressed={tag.active}
                className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  tag.active
                    ? "bg-secondary-container/70 text-on-secondary-container"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-variant"
                }`}
              >
                #{tag.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
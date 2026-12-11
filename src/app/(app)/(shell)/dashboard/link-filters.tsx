// link-filters.tsx
import Form from "next/form";
import Link from "next/link";
import { Folder, Heart, Inbox, Search, X, type LucideIcon } from "lucide-react";
import { getFolderTree } from "@/lib/folders/queries";
import { requireSession } from "@/lib/session";
import { folderFilterKey, resolveFolderFilter } from "./folder-filter";
import { dashboardHref, parseListParams, type RawParams } from "./list-params";
import { PLATFORM_FILTERS, PLATFORM_META } from "./platform-meta";

const chips: { id: string; label: string; icon?: LucideIcon }[] = [
  { id: "all", label: "All" },
  { id: "favorites", label: "Favorites", icon: Heart },
  ...PLATFORM_FILTERS.map((p) => ({
    id: p.toLowerCase(),
    label: PLATFORM_META[p].label,
    icon: PLATFORM_META[p].icon,
  })),
];

export async function LinkFilters({ searchParams }: { searchParams: Promise<RawParams> }) {
  const { user } = await requireSession();
  const params = parseListParams(await searchParams);
  const { flat } = await getFolderTree(user.id);

  const folderFilter = resolveFolderFilter(params.folder, flat);
  const folderKey = folderFilterKey(folderFilter);
  const base = { q: params.q, filter: params.filter, folder: folderKey, tag: params.tag };

  const folderLabel =
    folderFilter.kind === "folder" ? folderFilter.node.path : folderFilter.kind === "unfiled" ? "Unfiled" : "";

  return (
    <section className="flex flex-col gap-gutter-sm pt-gutter-xs">
      <div className="flex items-center gap-gutter-sm">
        <Form action="/dashboard" replace scroll={false} className="relative min-w-0 flex-1">
          {params.filter !== "all" && <input type="hidden" name="filter" value={params.filter} />}
          {folderKey && <input type="hidden" name="folder" value={folderKey} />}
          {params.tag && <input type="hidden" name="tag" value={params.tag} />}
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant"
          />
          <input
            key={params.q}
            type="search"
            name="q"
            defaultValue={params.q}
            enterKeyHint="search"
            autoComplete="off"
            maxLength={100}
            aria-label="Search saved links"
            placeholder="Search links, tags, or sites…"
            className="min-h-11 w-full rounded-full border border-outline-variant/70 bg-surface-container-lowest py-2.5 pl-11 pr-4 text-body-md text-on-surface shadow-sm transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </Form>

        <Link
          href="/folders"
          aria-label="Open folders"
          className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border text-primary shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
            folderKey
              ? "border-primary/20 bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80"
              : "border-outline-variant/70 bg-surface-container-lowest hover:bg-surface-container-low"
          }`}
        >
          <Folder aria-hidden="true" className="size-5" />
        </Link>
      </div>

      <nav
        aria-label="Filter saved links"
        className="no-scrollbar -mx-page-margin flex gap-gutter-sm overflow-x-auto px-page-margin py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {chips.map(({ id, label, icon: Icon }) => {
          const selected = id === params.filter;
          return (
            <Link
              key={id}
              href={dashboardHref({ ...base, filter: id })}
              replace
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                selected
                  ? "bg-primary text-on-primary"
                  : "border border-outline-variant/70 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              }`}
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  className={`size-[18px] ${id === "favorites" && !selected ? "text-primary" : ""}`}
                />
              )}
              {label}
            </Link>
          );
        })}
      </nav>

      {(folderKey || params.tag) && (
        <div className="flex items-center justify-between gap-gutter-sm pt-0.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-gutter-xs">
            <span className="mr-1 text-body-sm text-on-surface-variant">Showing</span>

            {folderKey && (
              <RemovableChip
                href={dashboardHref({ ...base, folder: "" })}
                removeLabel={`Remove ${folderLabel} folder filter`}
              >
                {folderFilter.kind === "unfiled" ? (
                  <Inbox aria-hidden="true" className="size-[18px]" />
                ) : (
                  <Folder aria-hidden="true" className="size-[18px]" />
                )}
                <span className="max-w-40 truncate">{folderLabel}</span>
              </RemovableChip>
            )}

            {params.tag && (
              <RemovableChip
                href={dashboardHref({ ...base, tag: "" })}
                removeLabel={`Remove #${params.tag} tag filter`}
              >
                <span className="max-w-40 truncate">#{params.tag}</span>
              </RemovableChip>
            )}
          </div>

          <Link
            href={dashboardHref({ ...base, folder: "", tag: "" })}
            replace
            scroll={false}
            className="inline-flex min-h-11 shrink-0 items-center rounded-default px-2 text-label-md text-primary transition-colors hover:bg-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Clear all
          </Link>
        </div>
      )}
    </section>
  );
}

function RemovableChip({
  href,
  removeLabel,
  children,
}: {
  href: string;
  removeLabel: string;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-secondary-container/70 pl-3 pr-0.5 text-label-md text-on-secondary-container">
      {children}
      <Link
        href={href}
        replace
        scroll={false}
        aria-label={removeLabel}
        className="inline-flex size-11 items-center justify-center rounded-full hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <X aria-hidden="true" className="size-[18px]" />
      </Link>
    </span>
  );
}
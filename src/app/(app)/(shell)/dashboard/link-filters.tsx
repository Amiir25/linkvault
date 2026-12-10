import Form from "next/form";
import Link from "next/link";
import { Heart, Search, type LucideIcon } from "lucide-react";
import { parseListParams, type RawParams } from "./list-params";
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
  const { q, filter } = parseListParams(await searchParams);

  function hrefFor(id: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (id !== "all") params.set("filter", id);
    const qs = params.toString();
    return qs ? `/dashboard?${qs}` : "/dashboard";
  }

  return (
    <section className="flex flex-col gap-gutter-md pt-gutter-xs">
      <Form action="/dashboard" replace scroll={false} className="relative">
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant"
        />
        <input
          key={q}
          type="search"
          name="q"
          defaultValue={q}
          enterKeyHint="search"
          autoComplete="off"
          maxLength={100}
          aria-label="Search saved links"
          placeholder="Search links, tags, or sites…"
          className="min-h-11 w-full rounded-full border border-outline-variant/70 bg-surface-container-lowest py-2.5 pl-11 pr-4 text-body-md text-on-surface shadow-sm transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </Form>

      <nav
        aria-label="Filter saved links"
        className="no-scrollbar -mx-page-margin flex gap-gutter-sm overflow-x-auto px-page-margin pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {chips.map(({ id, label, icon: Icon }) => {
          const selected = id === filter;
          return (
            <Link
              key={id}
              href={hrefFor(id)}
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
    </section>
  );
}
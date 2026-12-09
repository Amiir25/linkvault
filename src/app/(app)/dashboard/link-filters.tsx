import {
  AtSign,
  Briefcase,
  Camera,
  CirclePlay,
  Code,
  Globe,
  Heart,
  MessagesSquare,
  Music,
  Search,
  type LucideIcon,
} from "lucide-react";

const filters: { id: string; label: string; icon?: LucideIcon }[] = [
  { id: "all", label: "All" },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "youtube", label: "YouTube", icon: CirclePlay },
  { id: "instagram", label: "Instagram", icon: Camera },
  { id: "github", label: "GitHub", icon: Code },
  { id: "x", label: "X", icon: AtSign },
  { id: "tiktok", label: "TikTok", icon: Music },
  { id: "reddit", label: "Reddit", icon: MessagesSquare },
  { id: "linkedin", label: "LinkedIn", icon: Briefcase },
  { id: "web", label: "Web", icon: Globe },
];

// Inactive for now: there are no saved links to search or filter yet.
export function LinkFilters() {
  return (
    <section className="flex flex-col gap-gutter-md pt-gutter-xs">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant"
        />
        <input
          type="search"
          aria-label="Search saved links"
          placeholder="Search links, tags, or sites…"
          disabled
          className="min-h-11 w-full rounded-full border border-outline-variant/70 bg-surface-container-lowest py-2.5 pl-11 pr-4 text-body-md text-on-surface shadow-sm transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      <div
        role="group"
        aria-label="Filter saved links"
        className="no-scrollbar -mx-page-margin flex gap-gutter-sm overflow-x-auto px-page-margin pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {filters.map(({ id, label, icon: Icon }) => {
          const selected = id === "all";
          return (
            <button
              key={id}
              type="button"
              disabled
              aria-pressed={selected}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-label-lg transition-colors disabled:cursor-not-allowed ${
                selected
                  ? "bg-primary text-on-primary"
                  : "border border-outline-variant/70 bg-surface-container-lowest text-on-surface-variant disabled:opacity-60"
              }`}
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  className={`size-[18px] ${id === "favorites" ? "text-primary" : ""}`}
                />
              )}
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
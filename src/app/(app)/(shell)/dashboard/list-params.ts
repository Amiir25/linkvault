// list-params.ts  (extended)
import { MAX_TAG_LENGTH, normalizeTag } from "@/lib/links/tags";
import { PLATFORM_FILTERS } from "./platform-meta";

export type RawParams = Record<string, string | string[] | undefined>;

export type ListParams = { q: string; filter: string; folder: string; tag: string };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseListParams(raw: RawParams) {
  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  const f = (first(raw.filter) ?? "all").toLowerCase();

  const platform = PLATFORM_FILTERS.find((p) => p.toLowerCase() === f);
  const filter = f === "favorites" ? "favorites" : platform ? f : "all";

  const folder = (first(raw.folder) ?? "").trim().slice(0, 64); // folder id or "unfiled"
  const tag = normalizeTag(first(raw.tag) ?? "").slice(0, MAX_TAG_LENGTH);

  return { q, filter, platform, folder, tag };
}

export function dashboardHref(p: Partial<ListParams>) {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.filter && p.filter !== "all") sp.set("filter", p.filter);
  if (p.folder) sp.set("folder", p.folder);
  if (p.tag) sp.set("tag", p.tag);
  const qs = sp.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}
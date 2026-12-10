import { PLATFORM_FILTERS } from "./platform-meta";

export type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseListParams(raw: RawParams) {
  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  const f = (first(raw.filter) ?? "all").toLowerCase();

  const platform = PLATFORM_FILTERS.find((p) => p.toLowerCase() === f);
  const filter = f === "favorites" ? "favorites" : platform ? f : "all";

  return { q, filter, platform };
}
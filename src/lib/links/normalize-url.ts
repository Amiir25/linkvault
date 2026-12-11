const TRACKING_PARAMS = new Set([
  "fbclid", "gclid", "dclid", "msclkid", "igshid", "igsh",
  "mc_cid", "mc_eid", "_hsenc", "_hsmi", "ref_src",
]);

export function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

export function isHttpUrl(input: string) {
  return parseHttpUrl(input) !== null;
}

/**
 * url           -> what we store and open (credentials removed, otherwise as pasted)
 * normalizedUrl -> the dedupe key for @@unique([userId, normalizedUrl])
 */
export function normalizeUrl(input: string) {
  const parsed = parseHttpUrl(input);
  if (!parsed) return null;

  parsed.username = "";
  parsed.password = "";
  const url = parsed.toString();

  const n = new URL(parsed);
  n.protocol = "https:";
  n.hash = "";
  n.hostname = n.hostname.replace(/^www\./, "");

  for (const key of [...n.searchParams.keys()]) {
    if (key.startsWith("utm_") || TRACKING_PARAMS.has(key)) n.searchParams.delete(key);
  }
  n.searchParams.sort();

  if (n.pathname.length > 1) n.pathname = n.pathname.replace(/\/+$/, "") || "/";

  return { url, normalizedUrl: n.toString() };
}
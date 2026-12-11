import "server-only";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import * as cheerio from "cheerio";

export type LinkMetadata = {
  title?: string;
  description?: string;
  imageUrl?: string;
  faviconUrl?: string;
  siteName?: string;
};

const TIMEOUT_MS = 5000;
const MAX_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, prefix, "ipv4");
for (const [net, prefix] of [
  ["::", 128], ["::1", 128], ["64:ff9b::", 96],
  ["fc00::", 7], ["fe80::", 10], ["ff00::", 8],
] as const) blocked.addSubnet(net, prefix, "ipv6");

function isBlockedAddress(address: string) {
  const family = isIP(address);
  if (family === 0) return true;
  return blocked.check(address, family === 6 ? "ipv6" : "ipv4");
}

async function assertPublicHost(hostname: string) {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (isBlockedAddress(host)) throw new Error(`Blocked address: ${host}`);
    return;
  }
  const records = await lookup(host, { all: true });
  const bad = records.find((r) => isBlockedAddress(r.address));
  if (records.length === 0 || bad) {
    throw new Error(`Blocked address: ${bad?.address ?? "no DNS records"} for ${host}`);
  }
}

async function readCapped(res: Response, max: number) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    chunks.push(value);
    total += value.length;
    if (total >= max) {
      await reader.cancel();
      break;
    }
  }
  return new TextDecoder("utf-8").decode(Buffer.concat(chunks));
}

async function fetchHtml(startUrl: string) {
  let current = new URL(startUrl);
  const signal = AbortSignal.timeout(TIMEOUT_MS);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (current.protocol !== "http:" && current.protocol !== "https:") return null;
    if (current.port && current.port !== "80" && current.port !== "443") return null;
    await assertPublicHost(current.hostname);

    const res = await fetch(current, {
      redirect: "manual",
      signal,
      cache: "no-store",
      headers: {
        "User-Agent": "LinkVaultBot/1.0 (link preview)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      await res.body?.cancel();
      if (!location) return null;
      current = new URL(location, current);
      continue;
    }

    if (!res.ok) {
      console.warn("[fetchLinkMetadata] HTTP", res.status, current.toString());
      return null;
    }
    const type = res.headers.get("content-type") ?? "";
    if (!/text\/html|application\/xhtml\+xml/i.test(type)) {
      console.warn("[fetchLinkMetadata] not HTML:", type, current.toString());
      return null;
    }

    return { html: await readCapped(res, MAX_BYTES), finalUrl: current.toString() };
  }
  return null;
}

function clean(value: string | undefined, max: number) {
  const text = value?.replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : undefined;
}

function absolute(value: string | undefined, base: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim(), base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    const href = url.toString();
    return href.length <= 2048 ? href : undefined;
  } catch {
    return undefined;
  }
}

export async function fetchLinkMetadata(url: string): Promise<LinkMetadata | null> {
  try {
    const page = await fetchHtml(url);
    if (!page) return null;

    const $ = cheerio.load(page.html);
    const meta = (...keys: string[]) => {
      for (const key of keys) {
        const value = $(`meta[property="${key}"], meta[name="${key}"]`).first().attr("content");
        if (value?.trim()) return value;
      }
      return undefined;
    };

    const favicon =
      $('link[rel~="icon"], link[rel="apple-touch-icon"]').first().attr("href") ?? "/favicon.ico";

    return {
      title: clean(meta("og:title", "twitter:title") ?? $("title").first().text(), 300),
      description: clean(meta("og:description", "twitter:description", "description"), 500),
      imageUrl: absolute(meta("og:image", "twitter:image"), page.finalUrl),
      siteName: clean(meta("og:site_name"), 100),
      faviconUrl: absolute(favicon, page.finalUrl),
    };
  } catch (e) {
    console.warn("[fetchLinkMetadata] failed for", url, e);
    return null; // still never block saving on it
  }
}
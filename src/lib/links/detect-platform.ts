import { Platform } from "@/generated/prisma/client";

const HOSTS: [Platform, string[]][] = [
  [Platform.YOUTUBE, ["youtube.com", "youtu.be"]],
  [Platform.INSTAGRAM, ["instagram.com"]],
  [Platform.X, ["x.com", "twitter.com"]],
  [Platform.TIKTOK, ["tiktok.com"]],
  [Platform.REDDIT, ["reddit.com", "redd.it"]],
  [Platform.LINKEDIN, ["linkedin.com", "lnkd.in"]],
  [Platform.FACEBOOK, ["facebook.com", "fb.com", "fb.watch"]],
  [Platform.PINTEREST, ["pinterest.com", "pin.it"]],
  [Platform.GITHUB, ["github.com"]],
];

export function detectPlatform(url: string): Platform {
  const host = new URL(url).hostname.toLowerCase();
  for (const [platform, domains] of HOSTS) {
    if (domains.some((d) => host === d || host.endsWith(`.${d}`))) return platform;
  }
  return Platform.WEB;
}
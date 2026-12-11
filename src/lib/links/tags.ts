// src/lib/links/tags.ts  (pure: also used by the browser)
export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 30;

// "#Design Ideas" -> "design-ideas". Letters/numbers from any script are kept.
export function normalizeTag(input: string) {
  return input
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/^#+/, "")
    .replace(/[^\p{L}\p{M}\p{N}_-]+/gu, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeTags(inputs: string[]): { tags: string[]; error?: string } {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of inputs) {
    const tag = normalizeTag(raw);
    if (!tag || seen.has(tag)) continue;
    if (tag.length > MAX_TAG_LENGTH) {
      return { tags, error: `Tags can be up to ${MAX_TAG_LENGTH} characters.` };
    }
    seen.add(tag);
    tags.push(tag);
  }
  if (tags.length > MAX_TAGS) return { tags, error: `Up to ${MAX_TAGS} tags.` };
  return { tags };
}